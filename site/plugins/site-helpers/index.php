<?php

use Kirby\Cms\App;
use Kirby\Data\Data;

Kirby::plugin('site/site-helpers', [
    'blueprints' => [
        // The site blueprint is site/blueprints/site.base.yml. Its cookie banner
        // tab (kirby-consent) is only for roles with access to the plugin's
        // Consent-Check view, i.e. admins (see users/editor.yml). A tab can't
        // hide itself, so it's removed here. Its values stay when others save
        // the site: Kirby keeps content of fields that aren't in the blueprint.
        'site' => function (App $kirby): array {
            $blueprint = Data::read($kirby->root('blueprints') . '/site.base.yml');

            if ($kirby->user()?->role()->permissions()->for('access', 'consent-check') !== true) {
                unset($blueprint['tabs']['consent']);
            }

            return $blueprint;
        },
    ],
]);
