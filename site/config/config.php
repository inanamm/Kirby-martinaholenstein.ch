<?php

return [
    // Umami behind a consent banner (slothiestudio/kirby-consent), turned on
    // per domain, see config.martinaholenstein.ch.php.
    // data-domains: Umami only reports visits on martinaholenstein.ch, so
    // preview and localhost send nothing even after consent.
    'slothiestudio.consent.scripts' => [
        [
            'src' => 'https://cloud.umami.is/script.js',
            'defer' => true,
            'data-website-id' => 'b7267b35-a872-4630-9954-c41868867eb2',
            'data-domains' => 'martinaholenstein.ch',
        ],
    ],
    'tobimori.seo.robots.index' => false,

    // German (default, at /) and English (/en), see site/languages
    'languages' => true,

    // Index every published page, not only listed ones (projects/about may be unlisted)
    'tobimori.seo.robots.followPageStatus' => false,
    // "projects" only redirects to home
    'tobimori.seo.sitemap.excludeTemplates' => ['error', 'projects'],

    // Staticache writes finished pages to public_html/static, where Apache serves
    // them without PHP (see public_html/.htaccess). Each server has one domain,
    // so there's no per-domain folder.
    'cache' => [
        'pages' => [
            'active' => true,
            'type' => 'static',
            'root' => dirname(__DIR__, 2) . '/public_html/static',
            'prefix' => null,
        ],
    ],

    // Named thumb sizes. hover: the project image on the home page (350px
    // wide in main.css), resized instead of the original
    'thumbs' => [
        'presets' => [
            'hover' => [
                'width' => 900,
                'format' => 'webp',
            ],
        ],
    ],

    'panel' => [
        'favicon' => [
            [
                'rel' => 'apple-touch-icon',
                'type' => 'image/png',
                'href' => '/favicon/apple-touch-icon.png',
            ],
            [
                'rel' => 'icon',
                'type' => 'image/png',
                'sizes' => '32x32',
                'href' => '/favicon/favicon-32x32.png',
            ],
            [
                'rel' => 'icon',
                'type' => 'image/x-icon',
                'href' => '/favicon/favicon.ico',
            ],
        ],
    ],
];
