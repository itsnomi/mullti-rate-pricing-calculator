import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { userRepository } from "../../src/repositories/user.repository.js";
import { authService } from "../../src/services/auth.service.js";
import bcrypt from "bcrypt";

process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "7d";


vi.mock(
  "../../src/repositories/user.repository.js",
  () => ({
    userRepository: {
      create: vi.fn(),
      findByEmail: vi.fn(),
      findById: vi.fn(),
    },
  }),
);

describe("authService.signup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a new user with a hashed password", async () => {
    const input = {
      email: "test@example.com",
      password: "Password123!",
    };

    vi.mocked(
      userRepository.findByEmail,
    ).mockResolvedValue(null);

    vi.mocked(
      userRepository.create,
    ).mockImplementation(
      async (data) =>
        ({
          _id: "user-123",
          email: data.email,
          passwordHash: data.passwordHash,
        }) as any,
    );

    const result = await authService.signup(input);

    expect(
      userRepository.findByEmail,
    ).toHaveBeenCalledWith(
      "test@example.com",
    );

    expect(
      userRepository.create,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "test@example.com",
        passwordHash: expect.any(String),
      }),
    );

    const createCall = vi.mocked(
      userRepository.create,
    ).mock.calls[0][0];

    expect(createCall.passwordHash).not.toBe(
      "Password123!",
    );

    expect(result.user.email).toBe(
      "test@example.com",
    );

    expect(result.token).toEqual(
      expect.any(String),
    );
  });

  it("rejects signup when the email already exists", async () => {
    vi.mocked(
      userRepository.findByEmail,
    ).mockResolvedValue({
      email: "test@example.com",
      passwordHash: "existing-hash",
    } as any);

    await expect(
      authService.signup({
        email: "test@example.com",
        password: "Password123!",
      }),
    ).rejects.toThrow(
      "Email already registered",
    );

    expect(
      userRepository.create,
    ).not.toHaveBeenCalled();
  });
});

describe("authService.login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("logs in a user with valid credentials", async () => {
    const password = "Password123!";
    const passwordHash = await bcrypt.hash(password, 12);

    vi.mocked(
      userRepository.findByEmail,
    ).mockResolvedValue({
      _id: "user-123",
      email: "test@example.com",
      passwordHash,
    } as any);

    const result = await authService.login({
      email: "test@example.com",
      password,
    });

    expect(
      userRepository.findByEmail,
    ).toHaveBeenCalledWith(
      "test@example.com",
    );

    expect(result.user).toEqual({
      id: "user-123",
      email: "test@example.com",
    });

    expect(result.token).toEqual(
      expect.any(String),
    );
  });

  it("rejects login when the user does not exist", async () => {
    vi.mocked(
      userRepository.findByEmail,
    ).mockResolvedValue(null);

    await expect(
      authService.login({
        email: "missing@example.com",
        password: "Password123!",
      }),
    ).rejects.toThrow("Invalid email or password");
  });

  it("rejects login when the password is incorrect", async () => {
    const passwordHash = await bcrypt.hash(
      "CorrectPassword123!",
      12,
    );

    vi.mocked(
      userRepository.findByEmail,
    ).mockResolvedValue({
      _id: "user-123",
      email: "test@example.com",
      passwordHash,
    } as any);

    await expect(
      authService.login({
        email: "test@example.com",
        password: "WrongPassword123!",
      }),
    ).rejects.toThrow("Invalid email or password");
  });
});