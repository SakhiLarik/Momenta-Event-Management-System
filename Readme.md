
# Momenta


## Table of Contents

1. Overview
2. Functionalities
3. File and Folder Structure
4. Required Tools and Packages
5. Model Schema Structure
6. Installation

<br />
<br />

## Overview

Momenta is a web application built using Node.js, Express.js, and MongoDB. It allows users to create memories and upload image files, with features like privacy settings, authentication, and authorization.

<br />
<br />


## Functionalities

- Users can create account and login to thier account
- Users can create memories with title, description, and thumbnail image
- Users can upload multiple files to a memory
- Memories can be set as public or private
- Public memories are visible to all users, while private memories are only visible to the author
- All users can view and download the files of the public memories
- Authors can edit and delete their own memories
- Users can sort memories of any author by clicking author name on memory (like only show all public memories of that author)
- Authentication and authorization using session-based login system

<br />
<br />

## File and Folder Structure

- *public*: contains static assets
    - *CSS*: stylesheets
    - *icofont*: font files
    - *images*: default images
- *routes*: contains route handlers
    - *router.js*: handles application routes
- *views*: contains EJS template files
    - *memory*: contains EJS files required for a memory
    - *user*: contains EJS files required for user
- *controllers*: contains controller functions
    - handles file upload process for memories and files
- *models*: contains Mongoose model definitions
    - *User.js*: user schema
    - *Memory.js*: memory schema
    - *MemoryFiles.js*: memory file schema
- *uploads*: contains uploaded files
    - *event*: memory thumbnail images
    - *files*: memory files uploaded by users
    - *profile*: usable for storing user profile
<br />
<br />

## Required Tools and Packages

- *body-parser*: parses request bodies
- *bootstrap*: front-end framework
- *dotenv*: loads environment variables from .env file
- *ejs*: template engine
- *express*: web framework
- *express-flash*: flash message middleware
- *express-session*: session middleware
- *mongoose*: MongoDB ORM
- *multer*: file upload middleware
- *nodemon*: development server
<br />
<br />


## Model Schema Structure

The application uses three Mongoose models:

- *User*: represents a user
    - *_id*: unique identifier (default generated)
    - *name*: user name
    - *email*: user email
    - *password*: user password
    - *createdAt*: record creation date
    - *updatedAt*: record update date
- *Memory*: represents a memory
    - *userID*: foreign key referencing the User model
    - *_id*: unique identifier (default generated)
    - *title*: memory title 
    - *description*: memory description
    - *thumbnail*: memory thumbnail image
    - *public*: memory visibility (public or private)
    - *createdAt*: record creation date
    - *updatedAt*: record update date
- *MemoryFiles*: represents files uploaded to a memory
    - *_id*: unique identifier (default generated)
    - *user*: foreign key referencing the User model
    - *memory*: foreign key referencing the Memory model
    - *file*: uploaded file
    - *caption*: stores file name as caption
    - *createdAt*: record creation date
    - *updatedAt*: record update date

<br />
<br />

## Installation


1. Clone the repository: `git clone (link unavailable)
2. Install dependencies: `npm install`
3. Create a .env file and add your MongoDB connection string and other environment variables
4. Start the development server: `npm run dev`
5. Open your web browser and navigate to `http://localhost:3000`