# Sahan & Rachani · Wedding invitation

An online wedding invitation with RSVPs that land in a live table, plus a private admin page to see,
search and export every reply. Built with Next.js and hosted free on GitHub Pages.

- **Invitation:** https://ourevenet.github.io/Rachani-Sahan/
- **Admin (guest list and export):** https://ourevenet.github.io/Rachani-Sahan/admin/

## What guests see

A Middle-earth themed invitation. Guests first tap a round green door, which swings open onto
warm light (and starts the music). Behind it is the elven-green card with gold lettering, mist
drifting through the valley and fireflies. The rest is written on a parchment scroll:

- a countdown under a slowly turning gold ring with the couple's names in runes,
- **Kindly Reply** (name, attending or not, number of guests, whose guest they are, optional
  phone and note), sealed with a wax seal when sent,
- **Save the Date** (Google, Outlook and Apple calendar plus reminders),
- **The Venue**, with a hand-drawn map whose road draws itself to the feast, plus directions,
- **Get in Touch** (call or WhatsApp).

Fonts are Cinzel, Cinzel Decorative, EB Garamond and IM Fell English, chosen to stay easy to read.
Everyone who has turned on "reduce motion" on their phone gets the same page without the animations.
Guests can come back later on the same phone and change their reply; it updates their row
rather than adding a second one.

## What you see at /admin

Totals (replies, accepted, declined, guests coming, guests per side), search, filters, sortable
columns, delete for duplicates, and **Export Excel** (.xlsx) or **Export CSV**. On a phone each
reply shows as a small card. The page refreshes itself every minute while open.

## Changing details

Everything printed on the invitation is in [`data/invitation.json`](data/invitation.json): names,
date and time, venue, reply-by date, reminders, contact numbers and music. Edit it on GitHub,
commit to `main`, and the site rebuilds in about two minutes. To change the music, replace
`public/background-music.mp3`.

## Going live (one time)

1. **Turn on Pages:** repository **Settings > Pages > Build and deployment > Source: GitHub Actions.**
2. **Create the RSVP table:** in a free Supabase project, open **SQL Editor**, paste
   [`supabase/schema.sql`](supabase/schema.sql), change `CHANGE-THIS-PASSCODE` on the last line
   to your own admin passcode, and run it.
3. **Connect the site to the table:** in Supabase, **Project Settings > API**, copy the Project URL
   and the `anon` public key. In GitHub, **Settings > Secrets and variables > Actions > Variables**,
   add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Merge to `main` (or run the workflow from the Actions tab). Done.

Until step 3 is done the site runs in **preview mode**: everything works, but replies stay on the
device that sent them, and the admin passcode is `mellon`.

### Is the public key safe?

Yes. Guests can only call `submit_rsvp`, which adds or updates their own reply. The table itself is
locked (row level security with no public policies), and reading or deleting replies goes through
functions that check the admin passcode, stored only as a bcrypt hash, with a delay on wrong guesses.
To change the passcode, run the last statement of `schema.sql` again with a new value.

## Run it on your computer

    npm install
    npm run dev      # http://localhost:3000, admin at /admin

Copy `.env.example` to `.env.local` and fill it in to test against the live table.
