# Mealcraft — Assignment 2: Fetch and Search

ISTE-252 Foundations of Mobile Design | React Native + Expo

Mealcraft is a two-screen recipe browser using TheMealDB, a public API listed in the assignment. It searches meal names and displays photos, categories and cuisines. Selecting a result opens its complete recipe.

## Run the app

1. Install Node.js 22 LTS (22.13 or later) and npm.
2. Open the extracted `Mealcraft` folder in VS Code, then open its terminal.
3. Run:

   ```bash
   npm install
   npx expo install --fix
   npx expo start
   ```

4. Open using an Expo Go version compatible with SDK 56, or use an Android emulator. For a browser preview, press `w` in the Expo terminal (or run `npm run web`). The app requires internet access for live recipes and images. If your phone cannot reach the computer over LAN, try `npx expo start --tunnel`.

## Assignment requirements

| Requirement | Implementation |
| --- | --- |
| List screen with API search | `ListScreen` uses `FlatList` and fetches live results from TheMealDB. Initial search is chicken. |
| Empty and error states | Separate idle, loading, no-results and error states; error state includes retry. |
| Search input at top | Text keyboard (`keyboardType="default"`), Search return key, Search button, clear button, and optional quick searches. |
| API URL parameter | `search.php?s=...`; the search term is URL-encoded. |
| Detail screen | `DetailScreen` retrieves recipe by ID via `lookup.php?i=...`. |
| Stack navigation with params | Native stack: `navigation.navigate('Detail', { mealId, mealName })`; details read `route.params`. |
| Relevant information only | List: title, photo, category, cuisine. Detail: ingredients and quantities, instructions, optional source video. |

## Project files

- `App.js`: two screens, reusable components, styles and navigation.
- `src/api.js`: API requests and recipe data helpers.
- `index.js`: Expo entry point.
- `app.json` and `package.json`: project configuration and dependencies.
- `tests/api.test.cjs`: automated tests for request URLs, empty results, failures and recipe parsing.

## Test

Run `npm test` (Node's built-in test runner; mocks the API). To verify the full UI on your own device:

1. Start the app with internet enabled. Chicken recipes should load.
2. Search for `pasta` with the search button or keyboard. Results should change.
3. Search for `zzzznotarecipezzzz`. The no-results state should appear.
4. Clear the search. A search prompt should appear.
5. Search for `chicken`, open any result, and check the image, ingredients, quantities and instructions. Return to the list; the search should be retained.
6. Disable internet and submit a new search. An error should appear. Reconnect and tap Try again.
7. With results already loaded, disconnect internet before opening a recipe. The detail screen should show its error and allow retry.

The automated tests are mocked, not a substitute for the live device checks. The authoring environment could not install packages or reach the API, so the complete Expo app has not been run there.

## Submit the assignment

The PDF requires **one text file containing the link to a GitHub repository or Expo project**. Do not submit a local ZIP in place of that link.

1. Go to https://github.com/new and sign in.
2. Create a repository named `mealcraft-assignment-2`. Make it public if you are comfortable sharing the coursework, or ensure your professor can access a private repo.
3. Click **uploading an existing file** (or Add file → Upload files). Upload the contents of the extracted `Mealcraft` folder, including `src` and `tests`. Keep the folder structure intact. Do not upload `node_modules`.
4. Commit the files. Copy the actual repository URL from the address bar.
5. Paste that URL into `Assignment_2_Submission.txt` (provided separately), replacing the placeholder. Upload only that text file to MyCourses.

## API and documentation

- https://www.themealdb.com/api.php (educational test key `1`)
- https://docs.expo.dev/versions/v56.0.0/
- https://reactnavigation.org/docs/7.x/getting-started/

Recipes and images are supplied by TheMealDB. The app uses real API data, not bundled recipe fixtures. The test fixtures are only used by the automated tests.
