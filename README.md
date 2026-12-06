This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Personalización del regalo

El sistema solar (sol + 5 planetas con tema propio) se configura en
`lib/solar-system.ts`. Ahí puedes cambiar los nombres, colores y mensajes de
cada astro, y las criaturas de cada superficie en `SURFACE_LIFE`. La escena 3D
vive en `components/solar-system-scene.tsx` (viaje en nave, terrenos y
flora/fauna incluidos).

### Playlist del planeta Melodía

Las canciones viven en `public/music`. Al entrar al planeta Melodía aparece un
robot DJ: al tocarlo se abre una playlist con todos los archivos de audio de esa
carpeta. También puedes abrirla con el botón azul de la tarjeta del planeta.

Si quieres personalizar el título o el artista de una canción, añádela a
`TRACK_DETAILS` en `lib/music.ts`. Las canciones que no estén ahí usan el nombre
del archivo como título. Para agregar música nueva basta con copiar el archivo a
`public/music` y recargar la página.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
