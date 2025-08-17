const User = require("../models/user");
const Product = require("../models/post");
const bcrypt = require("bcryptjs");
const validator = require("validator");
const jwt = require("jsonwebtoken");

module.exports = {
  login: async function ({ email, password }) {
    // check if the email exist
    const user = await User.findOne({ email: email });

    if (!user) {
      const error = new Error("User not found");
      error.code = 404;
    }

    // if user exist then compare password
    const isEqual = await bcrypt.compare(password, user.password);

    // checking the truthy/ falsy
    if (!isEqual) {
      const error = new Error("Incorrect password");
      error.code = 401;
      throw error;
    }

    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email },
      "superdupersecret",
      { expiresIn: "1h" }
    );

    return { token: token, userId: user._id.toString() };
  },

  createUser: async function ({ userInput }, req) {
    // const email = userInput.email;

    //   validation of input
    const errors = [];
    if (!validator.isEmail(userInput.email)) {
      errors.push({ message: "E-mail is invalid" });
    }
    if (
      validator.isEmpty(userInput.password) ||
      !validator.isLength(userInput.password, { min: 5 })
    ) {
      errors.push({ message: "Password too short!" });
    }
    if (errors.length > 0) {
      const error = new Error("Invalid input.");
      error.data = errors;
      error.code = 422;
      throw error;
    }

    //   checking if user exist before
    const existingUser = await User.findOne({ email: userInput.email });
    if (existingUser) {
      const error = new Error("User exists already");
      throw error;
    }

    //hash the password with bcrypt
    const hashedPw = await bcrypt.hash(userInput.password, 12);
    const user = new User({
      email: userInput.email,
      name: userInput.name,
      password: hashedPw,
    });

    const createdUser = await user.save();

    //   recall createUser is meant to return a user object
    return { ...createdUser._doc, _id: createdUser._id.toString() };
  },

  createProduct: async function ({ productInput }, req) {
    if (!req.isAuth) {
      const error = new Error("Not authenticated!");
      error.code = 401;
      throw error;
    }
    const errors = [];
    if (
      validator.isEmpty(productInput.title) ||
      !validator.isLength(productInput.title, { min: 5 })
    ) {
      errors.push({ message: "Title must be at least five characters long" });
    }
    if (
      validator.isEmpty(productInput.content) ||
      !validator.isLength(productInput.content, { min: 5 })
    ) {
      errors.push({ message: "Content must be at least five characters long" });
    }
    if (errors.length > 0) {
      const error = new Error("Invalid input.");
      error.data = errors;
      error.code = 422;
      throw error;
    }
    const user = await User.findById({ _id: req.userId });
    if (!user) {
      const error = new Error("Invalid user.");
      error.code = 401;
      throw error;
    }
    const product = new Product({
      title: productInput.title,
      content: productInput.content,
      imageUrl: productInput.imageUrl,
      creator: user,
    });
    // save a new product to the product database
    const createdProduct = await product.save();
    // add the created product to the list of product created by the user.
    user.products.push(createdProduct);
    await user.save();
    return {
      ...createdProduct._doc,
      _id: createdProduct._id.toString(),
      createdAt: createdProduct.createdAt.toISOString(),
      updatedAt: createdProduct.updatedAt.toISOString(),
    };
  },
  products: async function ({ page }, req) {
    if (!req.isAuth) {
      const error = new Error("Not Authenticated!");
      error.code = 401;
      throw error;
    }
    if (!page) {
      page = 1;
    }
    const perPage = 2;
    const totalProducts = await Product.find().countDocuments();
    const products = await Product.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * perPage)
      .limit(perPage)
      .populate("creator");
    return {
      products: products.map(product => {
        return {
          ...product._doc,
          _id: product._id.toString(),
          createdAt: product.createdAt.toString(),
        };
      }),
      totalProducts: totalProducts,
    };
  },
};

/*
//one way of doing things

  createUser(args, req) {
    const email = args.userInput.email;
  },

  NOTE: in an async function graphql automatically
  returns your response for you, cheers!!!

  NOTE: createdAt and updatedAt are both return as a date format which graphql doesn't understand hence the need
  to be converted to string format

  .sort({ createdAt: -1 }) means sort with cretaedAt in decending order

  deal with pagination using skip() and limit()
*/
