# arpthef

Source code of [arpthef.my.id](https://www.arpthef.my.id), the portfolio of Mohammad Ariffansyah: projects, experience, awards and a way to get in touch.

## Screenshots

![Home page in the NOL theme](./static/assets/readme/home.webp)

|                         About                          |                             Experience                             |
| :----------------------------------------------------: | :----------------------------------------------------------------: |
|    ![About page](./static/assets/readme/about.webp)    |     ![Experience page](./static/assets/readme/experience.webp)     |
|                      **Projects**                      |                          **Project page**                          |
| ![Projects page](./static/assets/readme/projects.webp) |    ![A project's own page](./static/assets/readme/project.webp)    |
|                      **Contact**                       |                    **Home in the Comic theme**                     |
|  ![Contact page](./static/assets/readme/contact.webp)  | ![Home page in the Comic theme](./static/assets/readme/comic.webp) |

## Features

- **Two themes.** NOL is a poster in a Persona 5 style, in seven color pairs, with a character drawn in ASCII. Comic is made of navy and crimson panels. The owner picks the theme and color visitors see.
- **Backstage.** A private page at `/backstage` to edit projects and experience, upload images and the CV, and switch the theme or its color.
- **AI chat.** Answers questions about arp from the same projects and experience the pages show.
- **Themed page transitions**, which respect the reduced motion setting.
- **SEO.** Per-page tags, structured data, and a sitemap built from the database.

## Tech stack

- [SvelteKit](https://svelte.dev/docs/kit) with Svelte 5 and TypeScript
- [Tailwind CSS](https://tailwindcss.com/) 4
- [Supabase](https://supabase.com/) for the database, file storage and the backstage login
- [Groq](https://groq.com/) for the AI chat
- [Bun](https://bun.sh/) as the package manager, hosted on Vercel

## Getting started

You need Bun, a Supabase project and a Groq API key.

1. Clone and install:

   ```bash
   git clone https://github.com/Ariffansyah/arpthef.git
   cd arpthef
   bun install
   ```

2. Run [`supabase/schema.sql`](supabase/schema.sql) once in the Supabase SQL Editor. It creates the tables and the storage buckets.

3. Copy the example settings and fill them in:

   ```bash
   cp .env.example .env
   ```

   | Variable                                          | What it is                                   |
   | ------------------------------------------------- | -------------------------------------------- |
   | `GROQ_API_KEY`                                    | Key for the AI chat                          |
   | `SUPABASE_URL`                                    | Your project's URL                           |
   | `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` | API keys, used only on the server            |
   | `ADMIN_EMAIL`                                     | The one Supabase Auth user allowed backstage |

4. Start it and open [localhost:5173](http://localhost:5173):

   ```bash
   bun run dev
   ```

A new database is empty and shows the Comic theme. Sign in at `/backstage` to add content or switch to NOL.

## Scripts

| Command           | What it does                       |
| ----------------- | ---------------------------------- |
| `bun run dev`     | Start the development server       |
| `bun run build`   | Build for production               |
| `bun run preview` | Serve the production build locally |
| `bun run check`   | Type-check the project             |
| `bun run lint`    | Check formatting and lint rules    |
| `bun run format`  | Format every file                  |

## Where things are

| Path                     | What is there                           |
| ------------------------ | --------------------------------------- |
| `src/routes`             | Pages, the chat API and the sitemap     |
| `src/lib/components/nol` | Everything drawn only in the NOL theme  |
| `src/lib/server/db.ts`   | Database access and types               |
| `src/lib/themes.ts`      | The list of themes and NOL's colors     |
| `supabase/schema.sql`    | Tables, permissions and storage buckets |

## License

[MIT](LICENSE)
