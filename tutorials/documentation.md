This document covers the basics of what we use for documentation and how to 
generate docs.

## JSDoc
For documentation, we use [JSDoc](https://jsdoc.app/)
to generate an automated API reference, which includes the doc comments for 
each class and function. We also use the 
[better-docs](https://github.com/SoftwareBrothers/better-docs) theme, which 
styles the website and adds some features such as search and categories.

Please refer to the [JSDoc documentation](https://jsdoc.app/) for more 
information on how to use JSDoc doc comment tags.

## Generating Docs
To update the documentation files run the following command in the project
directory:
```bash
npm run docs
```

This will generate the documentation based on the current doc comments and 
output to the ``docs/`` directory, which is deployed to the website when pushed
to main.

The JSDoc config is stored in the ``jsdoc.json`` file.

## Adding Tutorials
To add new tutorials or update existing tutorials please refer to the 
[JSDoc Tutorials documentation](https://jsdoc.app/about-tutorials).

All tutorial markdown files must be stored in the ``tutorials/`` directory in 
order to be included in the JSDoc page.