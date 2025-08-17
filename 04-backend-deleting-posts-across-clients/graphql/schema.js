const { buildSchema } = require("graphql");

module.exports = buildSchema(`
type Product{
    _id: ID!
    title: String!
    content: String!
    imageUrl: String!
    creator: User!
    createdAt: String!
    updatedAt: String!
}

type User{
    _id: ID!
    name: String!
    email: String!
    password: String!
    status: String!
    products: [Product!]
}

input UserInputData{
    email: String!
    name: String!
    password: String!
}

input ProductInputData{
    title: String!
    content: String!
    imageUrl: String!
}

type AuthData {
    token: String!
    userId: String!
}

type ProductData{
    products: [Product!]!
    totalProducts: Int!
}

type RootQuery {
    login(email: String!, password: String!): AuthData! 
    products(page: Int):ProductData!
}

type RootMutation{
    createUser(userInput: UserInputData): User!
    createProduct(productInput: ProductInputData): Product!
}

schema{
    query: RootQuery
    mutation: RootMutation
}

`);

// NOTE: the exclamation mark after the hello in type RootQuery makes it compulsory to return string if not we get error
// ID is a special type by graphql indicating the _id is unique
// input is a special type in graphql use to specify the parameter expected by a function
