# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Technologies Used

- [Redux Toolkit](https://redux-toolkit.js.org/) for state management
- [TypeScript](https://www.typescriptlang.org/) for static typing
- [DaisyUI](https://daisyui.com/) for UI components
- [Tailwind CSS](https://tailwindcss.com/) for styling

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

## Git Flow

**Branches**

master: the main branch, include all product features.

production-server: The branch linked to the CI/CD pipeline of the production server. To update the production server, perform an interactive rebase onto the master branch. Once completed, upload the updated build. This will trigger the production server to go live with the changes.

dev: the develop branch, firstly checkout from master branch, each feature will be checkout from this branch.

staging server: The branch linked to the CI/CD pipeline of the staging server. To update the staging server, perform an interactive rebase onto the dev branch. Once completed, upload the updated build. This will trigger the staging server to go live with the changes.

feature: feature branch, should checkout from dev to do each feature.

## Special logics

**Company Selection for Quote Creation**

During testing and development, we always use the "test company" for creating and requesting quotes. This ensures that our development environment remains consistent and reliable for testing purposes.

**Environment Variables**

It is important to use the correct environment variables, such as the server URL and application mode, to ensure that the application is in the correct state. For local development, the server URL should be set to the local server address, and the application mode should be set to 'dev' to indicate that it is in development mode.
