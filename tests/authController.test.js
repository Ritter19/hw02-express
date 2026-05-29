const { login } = require("../controllers/authController");
const { User } = require("../models/user");
const jwt = require("jsonwebtoken");

jest.mock("../models/user", () => ({
  User: {
    findOne: jest.fn(),
  },
  joiLoginSchema: {
    validate: jest.fn(() => ({ error: undefined })),
  },
}));
jest.mock("jsonwebtoken");

describe("Login controller", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should return status 200 on successful login", async () => {
    const mockUser = {
      _id: "user-id",
      id: "user-id",
      email: "test@example.com",
      subscription: "starter",
      validPassword: jest.fn(() => true),
      save: jest.fn().mockResolvedValue(true),
    };
    User.findOne = jest.fn().mockResolvedValue(mockUser);
    jwt.sign.mockReturnValue("test-token");
    const req = { body: { email: "test@example.com", password: "password" } };
    const json = jest.fn();
    const status = jest.fn(() => ({ json }));
    const res = { status };
    const next = jest.fn();
    await login(req, res, next);
    expect(status).toHaveBeenCalledWith(200);
  });

  test("should return token in response on successful login", async () => {
    const mockUser = {
      _id: "user-id",
      id: "user-id",
      email: "test@example.com",
      subscription: "starter",
      validPassword: jest.fn(() => true),
      save: jest.fn().mockResolvedValue(true),
    };
    User.findOne = jest.fn().mockResolvedValue(mockUser);
    jwt.sign.mockReturnValue("test-token");
    const req = { body: { email: "test@example.com", password: "password" } };
    const json = jest.fn();
    const status = jest.fn(() => ({ json }));
    const res = { status };
    const next = jest.fn();
    await login(req, res, next);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ token: "test-token" }),
    );
  });

  test("should return user object with email and subscription as strings", async () => {
    const mockUser = {
      _id: "user-id",
      id: "user-id",
      email: "test@example.com",
      subscription: "starter",
      validPassword: jest.fn(() => true),
      save: jest.fn().mockResolvedValue(true),
    };
    User.findOne = jest.fn().mockResolvedValue(mockUser);
    jwt.sign.mockReturnValue("test-token");
    const req = { body: { email: "test@example.com", password: "password" } };
    const json = jest.fn();
    const status = jest.fn(() => ({ json }));
    const res = { status };
    const next = jest.fn();
    await login(req, res, next);
    const callArg = json.mock.calls[0][0];
    expect(callArg.user.email).toBe("test@example.com");
    expect(typeof callArg.user.email).toBe("string");
    expect(callArg.user.subscription).toBe("starter");
    expect(typeof callArg.user.subscription).toBe("string");
  });

  test("should return 401 on invalid credentials", async () => {
    const mockUser = {
      _id: "user-id",
      id: "user-id",
      email: "test@example.com",
      subscription: "starter",
      validPassword: jest.fn(() => false),
      save: jest.fn(),
    };
    User.findOne = jest.fn().mockResolvedValue(mockUser);
    const req = {
      body: { email: "test@example.com", password: "wrongpassword" },
    };
    const json = jest.fn();
    const status = jest.fn(() => ({ json }));
    const res = { status };
    const next = jest.fn();
    await login(req, res, next);
    expect(status).toHaveBeenCalledWith(401);
    expect(json).toHaveBeenCalledWith({
      message: "Email or password is wrong",
    });
  });

  test("should return 401 when user not found", async () => {
    User.findOne = jest.fn().mockResolvedValue(null);
    const req = {
      body: { email: "nonexistent@example.com", password: "password" },
    };
    const json = jest.fn();
    const status = jest.fn(() => ({ json }));
    const res = { status };
    const next = jest.fn();
    await login(req, res, next);
    expect(status).toHaveBeenCalledWith(401);
    expect(json).toHaveBeenCalledWith({
      message: "Email or password is wrong",
    });
  });

  test("should return 400 on validation error", async () => {
    const { joiLoginSchema } = require("../models/user");
    joiLoginSchema.validate.mockReturnValueOnce({
      error: { message: "Invalid email" },
    });
    const req = { body: { email: "invalid-email", password: "password" } };
    const json = jest.fn();
    const status = jest.fn(() => ({ json }));
    const res = { status };
    const next = jest.fn();
    await login(req, res, next);
    expect(status).toHaveBeenCalledWith(400);
  });
});
