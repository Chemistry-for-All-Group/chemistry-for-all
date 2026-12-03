This document covers the basics how to perform testing.

## Automated Testing
Chemistry for All uses [Jest](https://jestjs.io/) for JavaScript unit testing.
Please refer to the [Jest documentation](https://jestjs.io/docs/getting-started)
for information on syntax and how to write tests.

### Running Tests
To run the project's unit testing suite run the following command in the 
project directory:
```bash
npm test
```

To run a specific test suite run the following command and replace the path 
with the path to the test file:
```bash 
npm test ./Path/To/Tests/Example.test.js
```

### CI Pipeline
Our project has a basic CI pipeline in the form of a GitHub Action, which is
set up to automatically run the Jest testing suite whenever there is a push or
pull request to main.

## Manual Testing
To test the usability of the website we relied on manually testing it both for
functionality of the frontend and for usability with screen readers.

### Testing the website locally
To run the website locally for testing run the following command in the project
directory:
```bash
npm run serve
```

### Screen Readers
To ensure website functionality with screen readers, it is important to test the
website while using various screen readers to verify that things function as 
expected and are intuitive. 

The following is a list of screen readers for different operating systems along
with links to their user guides. Please refer to each screen reader's links for
more information on installation and usage.

> **_NOTE:_** We used *NVDA* and *Orca* during our testing, since they are both free
to use, but please feel free to try the other screen readers listed and research
other available screen readers.  

#### Windows
- [NVDA](https://www.nvaccess.org/) ([NVDA User Guide](https://download.nvaccess.org/documentation/en/userGuide.html)) **[Free]**
- [JAWS](https://vispero.com/jaws-screen-reader-software/) ([JAWS Training](https://www.freedomscientific.com/training/jaws/)) **[Paid]**

#### Linux
- [Orca](https://orca.gnome.org/) ([Orca User Guide](https://gnome.pages.gitlab.gnome.org/orca/help/)) **[Free]** 

#### Mac
- [VoiceOver](https://support.apple.com/guide/voiceover/welcome/mac) **[Free]**
