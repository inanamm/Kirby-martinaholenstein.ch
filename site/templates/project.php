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

    <?php foreach ($page->images()->sorted() as $image): ?>
        <div class="image-<?= $image->orientation() ?>">
            <img src="<?= $image->url() ?>" alt="<?= $image->name() ?>">
        </div>
    <?php endforeach ?>

    <?php snippet('seo/schemas') ?>
</body>

</html>