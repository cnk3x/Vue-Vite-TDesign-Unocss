import { defineConfig } from 'unocss';
import { presetAttributify, presetWind4, presetIcons } from 'unocss';
import { transformerDirectives, transformerCompileClass, transformerVariantGroup } from 'unocss';
import { presetAnimate } from '@retronew/unocss-preset-animate';
import { FileSystemIconLoader } from '@iconify/utils/lib/loader/node-loaders';

export default defineConfig({
    presets: [
        presetWind4(),
        presetAttributify(),
        presetIcons({
            extraProperties: { display: 'inline-block', width: '1em', height: '1em' },
            cdn: 'https://esm.sh/',
            collections: {
                carbon: () => import('@iconify-json/carbon/icons.json').then((i) => i.default),
                local: FileSystemIconLoader('./icons/svg'),
            },
        }),
        presetAnimate(),
    ],
    transformers: [
        transformerDirectives(),
        transformerCompileClass({ classPrefix: 't-' }),
        transformerVariantGroup(),
    ],
    theme: {
        colors: {
            primary: '#0052d9',
            success: '#00a870',
            warning: '#ff9100',
            error: '#e34d59',
        },
    },
    shortcuts: {
        'r-disabled': 'pointer-events-none opacity-50 cursor-not-allowed',
        'r-link': 'text-primary hover:text-error active:text-success',
        'r-pxc': 'absolute left-1/2 -translate-x-1/2',
        'r-pyc': 'absolute top-1/2 -translate-y-1/2',
        'r-pc': 'r-pxc r-pyc',
        'r-fxc': 'flex items-center',
        'r-fc': 'r-fxc justify-center',
    },
});
