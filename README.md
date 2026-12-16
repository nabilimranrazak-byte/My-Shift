# My Shift

A personal shift planner for rotating schedules. Plan morning, afternoon and overnight work, track leave and see monthly hours in Malaysia time.

## Use the web app

Open [My Shift](https://my-shift-myt-83q6.preciousknoll16.chatgpt.site) and tap a date. Choose a shift, adjust its times, then save. An earlier end time means the following day. Hours count toward the start date. To repeat a pattern, append the following days in order and select the number of cycles.

On iPhone, open the page in Safari and use **Share → Add to Home Screen**. The browser stores the roster locally. Clearing site data can erase it. Different browsers, devices and site addresses have separate storage.

## Notifications and Apple Calendar

1. Install [Scriptable](https://apps.apple.com/app/id1405459188). In the web app, choose **Alerts → Copy iPhone app**. The copied script includes a snapshot of your browser roster. Keep that copy private.
2. Create a script called **My Shift**, paste the code and run it. For a blank installation, you can use the code in [docs/MyShift.js](docs/MyShift.js) instead.
3. Under **Alerts**, test a notification. Allow notifications for Scriptable. The app queues up to 50 shift reminders. Reopen regularly to refresh them.
4. For optional one-way sync, tap **Connect Apple Calendar**, allow full calendar access, select a private writable calendar and enable sync. Keep the app open until it reports success. Previously imported events are separate and may duplicate the new events.

After setup, make changes in Scriptable. The browser and Scriptable do not sync with each other. The first run imports the copied roster only if no local Scriptable roster exists. Replace the script to update the app while preserving the roster. No backend or Apple credentials are required by this project.

## Development

Use Node.js 22 or newer. No package installation is required.

- Run `npm test` to build the web and iPhone bundles and run the simulated reminder and calendar checks.
- Run `python -m http.server 8080 --directory docs` and open http://localhost:8080/ for local development.
- Edit the templates and scripts in `src/`. The build embeds the offline interface into the Scriptable script and includes that script in the web page. Keep the source placeholders intact.
- Check notification delivery and calendar permissions on an actual iPhone before relying on alerts. The automated tests use mock iOS APIs.

## GitHub Pages

Use **Settings → Pages → Deploy from a branch**, select **main** and **/docs**, then save. Commit the rebuilt docs directory with each source change. Pages deploys that directory automatically on push. The original ChatGPT Sites deployment is separate.

Do not commit personal roster files, calendar exports or scripts copied from a populated planner.
