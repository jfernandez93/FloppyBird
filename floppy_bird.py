import random
import sys

import pygame


WIDTH = 480
HEIGHT = 720
GROUND_HEIGHT = 120
FPS = 60

GRAVITY = 0.45
FLAP_VELOCITY = -8.5
PIPE_SPEED = 3
PIPE_WIDTH = 70
PIPE_GAP = 190
PIPE_SPAWN_MS = 1500


class Bird:
    def __init__(self) -> None:
        self.x = WIDTH // 4
        self.y = HEIGHT // 2
        self.radius = 18
        self.velocity = 0.0

    @property
    def rect(self) -> pygame.Rect:
        return pygame.Rect(
            int(self.x - self.radius),
            int(self.y - self.radius),
            self.radius * 2,
            self.radius * 2,
        )

    def flap(self) -> None:
        self.velocity = FLAP_VELOCITY

    def update(self) -> None:
        self.velocity += GRAVITY
        self.y += self.velocity

    def draw(self, surface: pygame.Surface) -> None:
        pygame.draw.circle(surface, (255, 232, 64), (int(self.x), int(self.y)), self.radius)
        pygame.draw.circle(surface, (0, 0, 0), (int(self.x + 5), int(self.y - 6)), 3)
        beak = [
            (int(self.x + self.radius - 2), int(self.y)),
            (int(self.x + self.radius + 10), int(self.y - 4)),
            (int(self.x + self.radius + 10), int(self.y + 4)),
        ]
        pygame.draw.polygon(surface, (255, 140, 0), beak)


class PipePair:
    def __init__(self, x: int) -> None:
        self.x = x
        margin = 90
        self.gap_y = random.randint(margin, HEIGHT - GROUND_HEIGHT - margin)
        self.scored = False

    @property
    def top_rect(self) -> pygame.Rect:
        return pygame.Rect(int(self.x), 0, PIPE_WIDTH, int(self.gap_y - PIPE_GAP // 2))

    @property
    def bottom_rect(self) -> pygame.Rect:
        bottom_y = int(self.gap_y + PIPE_GAP // 2)
        return pygame.Rect(int(self.x), bottom_y, PIPE_WIDTH, HEIGHT - GROUND_HEIGHT - bottom_y)

    def update(self) -> None:
        self.x -= PIPE_SPEED

    def draw(self, surface: pygame.Surface) -> None:
        pipe_color = (73, 175, 72)
        edge_color = (53, 130, 52)
        for rect in (self.top_rect, self.bottom_rect):
            pygame.draw.rect(surface, pipe_color, rect)
            pygame.draw.rect(surface, edge_color, rect, 3)

    def offscreen(self) -> bool:
        return self.x + PIPE_WIDTH < 0


def draw_background(surface: pygame.Surface) -> None:
    surface.fill((135, 206, 235))
    pygame.draw.rect(surface, (222, 216, 149), (0, HEIGHT - GROUND_HEIGHT, WIDTH, GROUND_HEIGHT))
    for i in range(0, WIDTH, 30):
        pygame.draw.line(
            surface,
            (188, 182, 120),
            (i, HEIGHT - GROUND_HEIGHT),
            (i + 15, HEIGHT),
            2,
        )


def draw_text(
    surface: pygame.Surface,
    text: str,
    font: pygame.font.Font,
    color: tuple[int, int, int],
    center: tuple[int, int],
) -> None:
    image = font.render(text, True, color)
    rect = image.get_rect(center=center)
    surface.blit(image, rect)


def reset_game() -> tuple[Bird, list[PipePair], int, bool]:
    return Bird(), [], 0, True


def main() -> None:
    pygame.init()
    screen = pygame.display.set_mode((WIDTH, HEIGHT))
    pygame.display.set_caption("Floppy Bird")
    clock = pygame.time.Clock()

    score_font = pygame.font.SysFont("arial", 48, bold=True)
    ui_font = pygame.font.SysFont("arial", 30)

    spawn_pipe_event = pygame.USEREVENT + 1
    pygame.time.set_timer(spawn_pipe_event, PIPE_SPAWN_MS)

    bird, pipes, score, waiting_to_start = reset_game()
    game_over = False

    while True:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                pygame.quit()
                sys.exit(0)
            if event.type == pygame.KEYDOWN and event.key in (pygame.K_SPACE, pygame.K_UP):
                if game_over:
                    bird, pipes, score, waiting_to_start = reset_game()
                    game_over = False
                else:
                    if waiting_to_start:
                        waiting_to_start = False
                    bird.flap()
            if event.type == pygame.MOUSEBUTTONDOWN and event.button == 1:
                if game_over:
                    bird, pipes, score, waiting_to_start = reset_game()
                    game_over = False
                else:
                    if waiting_to_start:
                        waiting_to_start = False
                    bird.flap()
            if event.type == spawn_pipe_event and not (game_over or waiting_to_start):
                pipes.append(PipePair(WIDTH + 10))

        if not (game_over or waiting_to_start):
            bird.update()
            for pipe in pipes:
                pipe.update()

            pipes = [pipe for pipe in pipes if not pipe.offscreen()]

            for pipe in pipes:
                if not pipe.scored and pipe.x + PIPE_WIDTH < bird.x:
                    pipe.scored = True
                    score += 1

            collision = any(
                bird.rect.colliderect(pipe.top_rect) or bird.rect.colliderect(pipe.bottom_rect)
                for pipe in pipes
            )
            hit_ground = bird.y + bird.radius >= HEIGHT - GROUND_HEIGHT
            hit_ceiling = bird.y - bird.radius <= 0

            if collision or hit_ground or hit_ceiling:
                game_over = True

        draw_background(screen)
        for pipe in pipes:
            pipe.draw(screen)
        bird.draw(screen)

        draw_text(screen, str(score), score_font, (255, 255, 255), (WIDTH // 2, 70))

        if waiting_to_start:
            draw_text(screen, "Press SPACE or click to start", ui_font, (20, 20, 20), (WIDTH // 2, HEIGHT // 2))
        if game_over:
            draw_text(screen, "Game Over", score_font, (220, 40, 40), (WIDTH // 2, HEIGHT // 2 - 40))
            draw_text(screen, "Press SPACE to restart", ui_font, (20, 20, 20), (WIDTH // 2, HEIGHT // 2 + 10))

        pygame.display.flip()
        clock.tick(FPS)


if __name__ == "__main__":
    main()
