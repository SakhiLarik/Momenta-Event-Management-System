const express = require("express");
const router = express.Router();
const memoryUpload = require("../controllers/memories");
const uploadFiles = require("../controllers/_files");

// Database Models
const User = require("../models/User");
const Memory = require("../models/Memory");
const MemoryFiles = require("../models/MemoryFiles");
// middleware to test if authenticated
function isAuthenticated(req, res, next) {
  if (req.session.User) next();
  else res.redirect("/login");
}

// Route to display the index page
router.get("/", async (req, res) => {
  let memories = await Memory.find({ public: 1 })
    .populate("userID")
    .select("userID title description thumbnail public")
    .exec();

  let messages = {
    memoryNotFound: req.flash("memory-not-found"),
  };

  let login = false;
  let LoggedUser = null;
  if (req.session.isLoggedIn) {
    login = true;
    LoggedUser = req.session.User;
  }
  res.render("index", { login, messages, memories, LoggedUser });
});

// Authentication Routes
router.get("/login", (req, res) => {
  let old = "";
  let error = false;
  if (req.session.isLoggedIn) {
    res.redirect("/memories");
  } else {
    if (req.session.Error) {
      old = req.session.OldValues.email;
      error = true;
    }
    req.session.Error = false;
    req.session.OldValues = null;
    res.render("login", { old, error });
  }
  // res.render("login")
});

router.post("/login", async (req, res) => {
  // Login Logics
  let Login = await User.where("email", req.body.email.toLowerCase()).where(
    "password",
    req.body.password
  );
  if (Login.length == 0) {
    req.session.OldValues = req.body;
    req.session.Error = true;
    req.session.save(function (err) {
      if (err) return next(err);
      res.redirect("/login");
    });
  } else {
    // store user information in session, typically a user id
    req.session.User = Login[0];
    req.session.isLoggedIn = true;
    // save the session before redirection to ensure page
    // load does not happen before session is saved
    req.session.save(function (err) {
      if (err) return next(err);
      res.redirect("/memories");
    });
  }
});

router.get("/register", (req, res) => {
  let old = { name: "", email: "", phone: "" };
  let error = false;
  let errorList = [];
  if (req.session.isLoggedIn) {
    res.redirect("/memories");
  } else {
    if (req.session.Error) {
      let pass_exp = /^(?=.*\d)(?=.*[!@#$%^&*])(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
      let email_exp = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;
      let name_exp = /^[a-zA-Z ]{2,}$/;

      if (!name_exp.test(req.session.OldValues.name.length)) {
        errorList.push("Please enter the valid name");
      }
      if (!pass_exp.test(req.session.OldValues.password)) {
        errorList.push("Please enter the valid password");
      }
      if (!email_exp.test(req.session.OldValues.email)) {
        errorList.push("Please enter the valid email address");
      }
      old.name = req.session.OldValues.name;
      old.phone = req.session.OldValues.phone;
      old.email = req.session.OldValues.email;
      error = true;
    }
    req.session.Error = false;
    req.session.OldValues = null;
    res.render("register", { old, error, errorList });
  }
});

router.post("/register", async (req, res) => {
  // Register Logics
  let register = new User({
    name: req.body.name,
    email: req.body.email.toLowerCase(),
    password: req.body.password,
  });

  let errors = register.validateSync();

  if (errors) {
    req.session.OldValues = req.body;
    req.session.Error = true;
    req.session.save(function (err) {
      if (err) return next(err);
      res.redirect("/register");
    });
  } else {
    register.save();
    req.session.User = register;
    req.session.isLoggedIn = true;
    req.session.save(function (err) {
      if (err) return next(err);
      res.redirect("/memories");
    });
  }
});

router.get("/logout", (req, res) => {
  // Logout Logics
  delete req.session.User;
  delete req.session.isLoggedIn;
  delete req.session.Error;
  res.redirect("/login");
});

// Event Routes
router.get("/memories", isAuthenticated, async (req, res) => {
  let user_id = req.session.User._id;
  let memories = await Memory.where("userID", user_id);
  res.render("./memory/index", {
    memories,
  });
});

router.get("/memory/create", isAuthenticated, (req, res) => {
  res.render("./memory/create");
});

router.post(
  "/memory/create",
  isAuthenticated,
  memoryUpload.single("file"),
  (req, res) => {
    let set_public = 0;
    if (req.body.public) {
      set_public = 1;
    }
    // Create Event Login
    let newMemory = new Memory({
      userID: req.session.User._id,
      title: req.body.title,
      description: req.body.description,
      thumbnail: req.file.path,
      public: set_public,
    });
    let error = newMemory.validateSync();
    if (error) {
      req.flash("memory-save-failed", "Memory save failed!");
      res.redirect("/memories");
    } else {
      newMemory.save();
      req.flash("memory-save-success", "Memory save successfull!");
      res.redirect("/memories");
    }
  }
);

router.get("/memory/edit/:id", isAuthenticated, async (req, res) => {
  let memoryId = req.params.id;

  let memory = await Memory.where({ _id: memoryId });
  memory = memory[0];
  res.render("./memory/edit", { memory });
});

router.post(
  "/memory/edit/:id",
  isAuthenticated,
  memoryUpload.single("file"),
  async (req, res) => {
    // Update Event Login
    let set_public = 0;
    if (req.body.public) {
      set_public = 1;
    }
    let memoryId = req.params.id;
    if (req.file) {
      // Update with thumbnail
      if (req.body.title.length > 0 && req.body.description.length > 0) {
        try {
          let update = await Memory.updateOne(
            {
              _id: memoryId,
            },
            {
              $set: {
                title: req.body.title,
                description: req.body.description,
                thumbnail: req.file.path,
                public: set_public,
              },
            }
          );
          req.flash("memory-update-success", "Memory Updated Successfully!");
          res.redirect("/memories");
        } catch (error) {
          req.flash("memory-update-failed", "Memory Updated Failed!");
          res.redirect(`/memory/edit/${memoryId}`);
        }
      } else {
        req.flash(
          "memory-update-failed",
          "Please fill all the required fields!"
        );
        res.redirect(`/memory/edit/${memoryId}`);
      }
    } else {
      // update without thumbnail
      if (req.body.title.length > 0 && req.body.description.length > 0) {
        try {
          let update = await Memory.updateOne(
            {
              _id: memoryId,
            },
            {
              $set: {
                title: req.body.title,
                description: req.body.description,
                public: set_public,
              },
            }
          );
          req.flash("memory-update-success", "Memory Updated Successfully!");
          res.redirect("/memories");
        } catch (error) {
          req.flash("memory-update-failed", "Memory Updated Failed!");
          res.redirect(`/memory/edit/${memoryId}`);
        }
      } else {
        req.flash(
          "memory-update-failed",
          "Please fill all the required fields!"
        );
        res.redirect(`/memory/edit/${memoryId}`);
      }
    }
  }
);

router.get("/memory/show/:id", async (req, res) => {
  let memoryId = req.params.id;
  let LoggedUser = null;
  try {
    let memory = await Memory.where({ _id: memoryId });
    memory = memory[0];
    let files = await MemoryFiles.where({ memory: memoryId });
    let login = false;
    if (req.session.isLoggedIn) {
      login = true;
      LoggedUser = req.session.User;
    }
    res.render("./memory/show", { login, memory, files, LoggedUser });
  } catch (error) {
    req.flash("memory-not-found", "Sorry! Memory not found");
    res.redirect("/");
  }
});

router.post("/memory/delete/:id", isAuthenticated, async (req, res) => {
  // Delete Event Logic
  let MemoryId = req.params.id;
  let deleted = await Memory.deleteOne({ _id: MemoryId });
  req.flash("memory-delete-success", "Memory deleted successfully!");
  res.redirect("/memories");
});

router.post("/memory/visibility/:id", isAuthenticated, async (req, res) => {
  // Change private to public
  let memory = req.params.id;
  let userID = req.session.User._id;
  let found = await Memory.findOne({ _id: memory, userID });
  if (found) {
    let public = found.public ? 0 : 1;
    let update = await Memory.updateOne(
      { _id: memory, userID },
      { $set: { public } }
    );
    res.redirect("/memories");
  } else {
    res.redirect("/memories");
  }
});

router.get("/memories/user/:id", async (req, res) => {
  // Show memories of the single author
  let userID = req.params.id;
  let uploadUser = await User.find({ _id: userID });
  let memories = await Memory.where("public", 1)
    .where("userID", userID)
    .populate("userID")
    .exec();
  let messages = {
    memoryNotFound: req.flash("memory-not-found"),
  };

  let login = false;
  let LoggedUser = null;
  if (req.session.isLoggedIn) {
    login = true;
    LoggedUser = req.session.User;
  }
  res.render("./user/index", {
    login,
    messages,
    memories,
    LoggedUser,
    userID,
    uploadUser,
  });
});

router.post(
  "/memory/uploadFiles",
  isAuthenticated,
  uploadFiles.array("files", 12),
  async (req, res) => {
    let files = req.files;
    let memoryId = req.body.memory;
    let userID = req.session.User._id;
    // await MemoryFiles.deleteMany({memory:memoryId});
    files.forEach((file, index) => {
      const filePath = file.path;
      let filename = file.originalname.split(".");
      filename.pop();
      const set_caption = filename[0];
      let uploadSingle = new MemoryFiles({
        user: userID,
        memory: memoryId,
        file: filePath,
        caption: set_caption,
      });
      let errors = uploadSingle.validateSync();
      if (errors) {
        messages = req.flash(
          "upload-failed",
          "Failed to upload files on the server"
        );
        res.redirect(`/memory/show/${memoryId}`);
      }
      uploadSingle.save();
    });
    messages = req.flash("upload-success", "Successfuly uploaded files!");
    res.redirect(`/memory/show/${memoryId}`);
  }
);

router.post("/memory/delete_file/:id", isAuthenticated, async (req, res) => {
  // Delete Event Logic
  let FileId = req.params.id;
  let memory = req.body.memory;
  let userID = req.session.User._id;
  let found = await MemoryFiles.findOne({ _id: FileId, user: userID, memory });
  if (!found) {
    req.flash(
      "file-delete-failed",
      "File deleted failed! file does not exist or you don't have persmissions"
    );
    console.log(
      "File deleted failed! file does not exist or you don't have persmissions"
    );
    res.redirect("/memory/show/" + memory);
  } else {
    let deleted = await MemoryFiles.deleteOne({
      _id: FileId,
      user: userID,
      memory,
    });
    req.flash("file-delete-success", "File deleted successfully!");
    res.redirect("/memory/show/" + memory);
  }
});
module.exports = router;
