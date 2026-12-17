const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { describe, it } = require("node:test");
const { calculate } = require("../calculator.js");

describe("calculate", () => {
  describe("addition", () => {
    it("adds the example values", () => {
      assert.equal(calculate(2, "+", 3), 5);
    });

    it("supports decimal and negative operands", () => {
      assert.equal(calculate(1.25, "+", -0.5), 0.75);
    });
  });

  describe("subtraction", () => {
    it("subtracts the example values", () => {
      assert.equal(calculate(10, "-", 4), 6);
    });

    it("supports negative results", () => {
      assert.equal(calculate(4, "-", 10), -6);
    });
  });

  describe("multiplication", () => {
    it("multiplies the example values", () => {
      assert.equal(calculate(45, "*", 2), 90);
    });

    it("supports negative operands and zero", () => {
      assert.equal(calculate(-3, "*", 0), -0);
    });
  });

  describe("division", () => {
    it("divides the example values", () => {
      assert.equal(calculate(20, "/", 5), 4);
    });

    it("supports fractional and negative results", () => {
      assert.equal(calculate(-3, "/", 2), -1.5);
    });

    it("rejects division by positive or negative zero", () => {
      assert.throws(() => calculate(1, "/", 0), /Cannot divide by zero/);
      assert.throws(() => calculate(1, "/", -0), /Cannot divide by zero/);
    });
  });

  it("rejects unsupported operations", () => {
    assert.throws(() => calculate(2, "%", 3), /Unsupported operation: %/);
  });
});

describe("calculator CLI", () => {
  const calculatorPath = path.join(__dirname, "..", "calculator.js");

  function runCalculator(...args) {
    return spawnSync(process.execPath, [calculatorPath, ...args], {
      encoding: "utf8",
    });
  }

  it("prints the result for valid input", () => {
    const result = runCalculator("8", "*", "2");

    assert.equal(result.status, 0);
    assert.equal(result.stdout, "16\n");
    assert.equal(result.stderr, "");
  });

  it("shows usage when the argument count is incorrect", () => {
    const result = runCalculator("8", "+");

    assert.equal(result.status, 1);
    assert.match(result.stderr, /Usage:/);
  });

  it("rejects empty and non-finite operands", () => {
    const emptyOperand = runCalculator("", "+", "2");
    assert.equal(emptyOperand.status, 1);
    assert.match(emptyOperand.stderr, /Both operands must be valid numbers/);

    const nonFiniteOperand = runCalculator("Infinity", "+", "2");
    assert.equal(nonFiniteOperand.status, 1);
    assert.match(nonFiniteOperand.stderr, /Both operands must be finite numbers/);
  });

  it("reports division by zero and unsupported operations", () => {
    const divisionByZero = runCalculator("2", "/", "0");
    assert.equal(divisionByZero.status, 1);
    assert.match(divisionByZero.stderr, /Cannot divide by zero/);

    const unsupportedOperation = runCalculator("2", "^", "3");
    assert.equal(unsupportedOperation.status, 1);
    assert.match(unsupportedOperation.stderr, /Unsupported operation: \^/);
  });
});
