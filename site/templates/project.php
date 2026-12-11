<!doctype html>
<!-- MARTINA HOLENSTEIN — <?php echo date('m Y'); ?> -->

<html lang="<?= $kirby->language()?->code() ?? 'de' ?>">

<?php snippet('head') ?>

<body class="project-page">
    <?php snippet('consent/banner') ?>
    <div class="textoben">

        <?php snippet('projectHeader') ?>

        <main>
            <h2>
                <?= $page->subtitle()->kt() ?>
            </h2>

            <p>
                <?= $page->text()->kt() ?>
            </p><br>
            <p>
                <?= $page->info()->kt() ?>
            </p>
        </main>
    </div>

    <?php
    // Resized WebP versions instead of the originals (often several MB each).
    // sizes follows the image widths in main.css: portrait images are 75vw
    // from 720px and 50vw from 1200px, everything else is full width.
    $widths = [480, 800, 1200, 1600, 2400];
?>
    <?php foreach ($page->images()->sorted()->values() as $i => $image): ?>
        <?php
    // No larger than the original: Kirby doesn't upscale
    $srcset = [];
        foreach ([...array_filter($widths, fn ($width) => $width < $image->width()), $image->width()] as $width) {
            $srcset[$width . 'w'] = [
                'width' => $width,
                'format' => 'webp',
            ];
        }
        $sizes = $image->orientation() === 'portrait'
            ? '(min-width: 1200px) 50vw, (min-width: 720px) 75vw, 100vw'
            : '100vw';
        ?>
        <div class="image-<?= $image->orientation() ?>">
            <img
                src="<?= $image->thumb([
                    'width' => min(1200, $image->width()),
                    'format' => 'webp',
                ])->url() ?>"
                srcset="<?= $image->srcset($srcset) ?>"
                sizes="<?= $sizes ?>"
                width="<?= $image->width() ?>"
                height="<?= $image->height() ?>"
                alt="<?= $image->alt()->or($image->name())->esc() ?>"
                <?= $i === 0 ? 'fetchpriority="high"' : 'loading="lazy"' ?>>
        </div>
    <?php endforeach ?>

    <?php snippet('seo/schemas') ?>
</body>

</html>