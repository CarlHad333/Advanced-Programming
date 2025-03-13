// Position the cmd to have Expression.js as a file
// node .\Expression.js or node Expression.js to test this JS file
// Carl Haddad - 11/03/2025

class Expression {
  static instancesCreated = 0;
  static instancesDestroyed = 0;

  constructor() {
    Expression.instancesCreated++;
  }

  // Method to display the expression (to be implemented in subclasses)
  display() {
    throw new Error("to be implemented in subclasses");
  }

  // Method to derive the expression with respect to a variable
  derive(variableName) {
    throw new Error("to be implemented in subclasses");
  }

  // Method to simplify the expression
  simplify() {
    throw new Error("to be implemented in subclasses");
  }

  // Override valueOf() to enable numerical comparisons
  valueOf() {
    return NaN; // By default, an expression has no numerical value
  }

  // Override toString() to facilitate display
  toString() {
    return this.display();
  }
}


class Number extends Expression {
  constructor(value) {
    super();
    this.value = value;
  }

  getValue() {
    return this.value;
  }

  display() {
    return String(this.value);
  }

  derive(variableName) {
    return new Number(0); 
  }

  simplify() {
    return new Number(this.value); // A number is already in simplified form
  }

  valueOf() {
    return this.value;
  }
}


class Variable extends Expression {
  constructor(name) {
    super();
    this.name = name;
  }

  getName() {
    return this.name;
  }

  display() {
    return this.name;
  }

  derive(variableName) {
    // If deriving with respect to this variable, result is 1, otherwise 0
    return new Number(this.name === variableName ? 1 : 0);
  }

  simplify() {
    return new Variable(this.name); // A variable is already in simplified form
  }
}

// Operation class (abstract)
class Operation extends Expression {
  constructor(left, right) {
    super();
    this.left = left;
    this.right = right;
  }
}


class Addition extends Operation {
  constructor(left, right) {
    super(left, right);
  }

  display() {
    return `(${this.left.display()} + ${this.right.display()})`;
  }

  derive(variableName) {
    // The derivative of a sum is the sum of derivatives
    return new Addition(
      this.left.derive(variableName),
      this.right.derive(variableName),
    );
  }

  simplify() {
    const leftSimplified = this.left.simplify();
    const rightSimplified = this.right.simplify();

    const leftValue = leftSimplified.valueOf();
    const rightValue = rightSimplified.valueOf();

    if (leftValue === 0) {
      return rightSimplified;
    }

    if (rightValue === 0) {
      return leftSimplified;
    }

    if (!isNaN(leftValue) && !isNaN(rightValue)) {
      return new Number(leftValue + rightValue);
    }

    return new Addition(leftSimplified, rightSimplified);
  }

  valueOf() {
    const leftValue = this.left.valueOf();
    const rightValue = this.right.valueOf();

    if (!isNaN(leftValue) && !isNaN(rightValue)) {
      return leftValue + rightValue;
    }
    return NaN;
  }
}


class Multiplication extends Operation {
  constructor(left, right) {
    super(left, right);
  }

  display() {
    return `(${this.left.display()} * ${this.right.display()})`;
  }

  derive(variableName) {
    return new Addition(
      new Multiplication(this.left.derive(variableName), this.right),
      new Multiplication(this.left, this.right.derive(variableName)),
    );
  }

  simplify() {
    const leftSimplified = this.left.simplify();
    const rightSimplified = this.right.simplify();

    const leftValue = leftSimplified.valueOf();
    const rightValue = rightSimplified.valueOf();

    if (leftValue === 0 || rightValue === 0) {
      return new Number(0);
    }

    if (leftValue === 1) {
      return rightSimplified;
    }

    if (rightValue === 1) {
      return leftSimplified;
    }

    if (!isNaN(leftValue) && !isNaN(rightValue)) {
      return new Number(leftValue * rightValue);
    }

    return new Multiplication(leftSimplified, rightSimplified);
  }

  valueOf() {
    const leftValue = this.left.valueOf();
    const rightValue = this.right.valueOf();

    if (!isNaN(leftValue) && !isNaN(rightValue)) {
      return leftValue * rightValue;
    }
    return NaN;
  }
}

// Server communication
const axios = require("axios");
const SERVER_URL = "http://wdi.centralesupelec.fr/expression";

// Progress indicator
class ProgressIndicator {
  constructor() {
    this.isRunning = false;
    this.interval = null;
  }

  start() {
    this.isRunning = true;
    this.interval = setInterval(() => {
      if (this.isRunning) {
        process.stdout.write(".");
      }
    }, 200);
  }

  stop() {
    this.isRunning = false;
    if (this.interval) {
      clearInterval(this.interval);
      process.stdout.write("\n");
    }
  }
}

// Global variable for tick function
let running = true;

// Tick function as specified in the requirements
async function tick() {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    while (running) {
        console.log('Sleeping 0.2 second...');
        await sleep(200);
    }
}

// Async function to build an expression
async function fetchExpression() {
  try {
    const response = await axios.get(SERVER_URL);
    const content = response.data.content;
    
    // Log each response from the server
    console.log("Server response:", content);

    // If it's a number or variable, return it directly
    if (!isNaN(content) || content === "x" || content === "y") {
      return content;
    }

    // If it's an operator, recursively fetch the operands
    if (content === "+" || content === "*") {
      const left = await fetchExpression();
      const right = await fetchExpression();
      return `(${left}) ${content} (${right})`;
    }

    throw new Error(`Unexpected value received: ${content}`);
  } catch (error) {
    console.error("Error fetching expression:", error);
    return null;
  }
}

// Function to parse a mathematical expression string into an Expression object
function parseExpression(expressionStr) {
  // First, clean up the string by removing extra spaces
  expressionStr = expressionStr.replace(/\s+/g, "");

  // If it's a single number
  if (!isNaN(expressionStr)) {
    return new Number(parseInt(expressionStr));
  }

  // If it's a variable
  if (expressionStr === "x" || expressionStr === "y") {
    return new Variable(expressionStr);
  }

  // Handle expressions with parentheses
  let parenthesesCount = 0;
  let mainOperatorIndex = -1;

  for (let i = 0; i < expressionStr.length; i++) {
    if (expressionStr[i] === "(") {
      parenthesesCount++;
    } else if (expressionStr[i] === ")") {
      parenthesesCount--;
    } else if (
      (expressionStr[i] === "+" || expressionStr[i] === "*") &&
      parenthesesCount === 0
    ) {
      mainOperatorIndex = i;
      if (expressionStr[i] === "+") {
        break;
      }
    }
  }

  if (mainOperatorIndex !== -1) {
    const operator = expressionStr[mainOperatorIndex];
    const leftStr = expressionStr.substring(0, mainOperatorIndex);
    const rightStr = expressionStr.substring(mainOperatorIndex + 1);

    // Clean up the strings by removing outer parentheses if they exist
    const cleanLeftStr = leftStr.startsWith("(") && leftStr.endsWith(")")
      ? leftStr.substring(1, leftStr.length - 1)
      : leftStr;
    const cleanRightStr = rightStr.startsWith("(") && rightStr.endsWith(")")
      ? rightStr.substring(1, rightStr.length - 1)
      : rightStr;

    const leftExpr = parseExpression(cleanLeftStr);
    const rightExpr = parseExpression(cleanRightStr);

    if (operator === "+") {
      return new Addition(leftExpr, rightExpr);
    } else if (operator === "*") {
      return new Multiplication(leftExpr, rightExpr);
    }
  }

  // If the expression is wrapped in parentheses, remove them and try again
  if (expressionStr.startsWith("(") && expressionStr.endsWith(")")) {
    return parseExpression(expressionStr.substring(1, expressionStr.length - 1));
  }

  throw new Error(`Unable to parse expression: ${expressionStr}`);
}


function runTests() {
  console.log("Running Expression Tests\n");

  // Test 1: Basic operations
  console.log("Test 1 - Basic Operations:");
  const x = new Variable("x");
  const y = new Variable("y");
  const expr1 = new Addition(
    new Multiplication(new Number(2), x),
    new Multiplication(new Number(3), y)
  );
  console.log("Original:", expr1.display());
  console.log("Derivative (x):", expr1.derive("x").simplify().display());
  console.log("Derivative (y):", expr1.derive("y").simplify().display());

  // Test 2: Simplification with zeros and ones
  console.log("\nTest 2 - Zero and One Simplifications:");
  const expr2 = new Multiplication(
    new Addition(new Number(0), x),
    new Addition(y, new Number(0))
  );
  console.log("Original:", expr2.display());
  console.log("Simplified:", expr2.simplify().display());

  // Test 3: Nested operations with constants
  console.log("\nTest 3 - Nested Operations with Constants:");
  const expr3 = new Multiplication(
    new Addition(new Number(1), new Number(2)),
    new Multiplication(x, y)
  );
  console.log("Original:", expr3.display());
  console.log("Simplified:", expr3.simplify().display());

  // Test 4: Complex nested expressions
  console.log("\nTest 4 - Complex Nested Expressions:");
  const expr4 = new Addition(
    new Multiplication(
      new Addition(new Number(2), new Number(3)),
      new Variable("x")
    ),
    new Multiplication(
      new Addition(new Number(4), new Number(5)),
      new Variable("y")
    )
  );
  console.log("Original:", expr4.display());
  console.log("Derivative (x):", expr4.derive("x").simplify().display());
  console.log("Derivative (y):", expr4.derive("y").simplify().display());

  // Test 5: Multiple levels of nesting
  console.log("\nTest 5 - Multiple Levels of Nesting:");
  const expr5 = new Multiplication(
    new Addition(
      new Multiplication(new Number(2), x),
      new Number(3)
    ),
    new Addition(
      new Multiplication(new Number(4), y),
      new Number(5)
    )
  );
  console.log("Original:", expr5.display());
  console.log("Derivative (x):", expr5.derive("x").simplify().display());
  console.log("Derivative (y):", expr5.derive("y").simplify().display());

  // Test 6: Complex simplification cases
  console.log("\nTest 6 - Complex Simplification Cases:");
  const expr6 = new Multiplication(
    new Addition(
      new Multiplication(new Number(0), x),
      new Number(1)
    ),
    new Addition(
      new Multiplication(new Number(2), y),
      new Number(0)
    )
  );
  console.log("Original:", expr6.display());
  console.log("Simplified:", expr6.simplify().display());
}

// Enhanced main function with multiple server tests
async function main() {
    console.log("Starting Expression Server Tests\n");

    // Start the tick function in parallel
    tick().catch(console.error);

    const progress = new ProgressIndicator();
    
    try {
        // Test 1: Expression 1
        console.log("Test 1 - Expression 1:");
        progress.start();
        const expr1 = await fetchExpression();
        progress.stop();
        if (expr1) {
            const parsed1 = parseExpression(expr1);
            console.log("Expression 1:", parsed1.display());
            console.log("Derivatives:");
            console.log("d/dx:", parsed1.derive("x").simplify().display());
            console.log("d/dy:", parsed1.derive("y").simplify().display());
            console.log("Simplified:", parsed1.simplify().display());

            // Additional analysis
            console.log("\nExpression Analysis:");
            console.log("Number of operations:", countOperations(parsed1));
            console.log("Maximum nesting level:", getMaxNestingLevel(parsed1));
        }

        // Test 2: Expression 2
        console.log("\nTest 2 - Expression 2:");
        progress.start();
        const expr2 = await fetchExpression();
        progress.stop();
        if (expr2) {
            const parsed2 = parseExpression(expr2);
            console.log("Expression 2:", parsed2.display());
            console.log("Derivatives:");
            console.log("d/dx:", parsed2.derive("x").simplify().display());
            console.log("d/dy:", parsed2.derive("y").simplify().display());
            console.log("Simplified:", parsed2.simplify().display());

            // Additional analysis
            console.log("\nExpression Analysis:");
            console.log("Number of operations:", countOperations(parsed2));
            console.log("Maximum nesting level:", getMaxNestingLevel(parsed2));
        }

        // Test 3: Expression 3
        console.log("\nTest 3 - Expression 3:");
        progress.start();
        const expr3 = await fetchExpression();
        progress.stop();
        if (expr3) {
            const parsed3 = parseExpression(expr3);
            console.log("Expression 3:", parsed3.display());
            console.log("Derivatives:");
            console.log("d/dx:", parsed3.derive("x").simplify().display());
            console.log("d/dy:", parsed3.derive("y").simplify().display());
            console.log("Simplified:", parsed3.simplify().display());
            
            // Additional analysis
            console.log("\nExpression Analysis:");
            console.log("Number of operations:", countOperations(parsed3));
            console.log("Maximum nesting level:", getMaxNestingLevel(parsed3));
        }
    } catch (error) {
        progress.stop();
        console.error("Error in server tests:", error);
    } finally {
        // Stop the tick function when all tests are done
        running = false;
    }
}

// Helper function to count operations in an expression
function countOperations(expr) {
  if (expr instanceof Operation) {
    return 1 + countOperations(expr.left) + countOperations(expr.right);
  }
  return 0;
}

// Helper function to get maximum nesting level
function getMaxNestingLevel(expr) {
  if (expr instanceof Operation) {
    return 1 + Math.max(
      getMaxNestingLevel(expr.left),
      getMaxNestingLevel(expr.right)
    );
  }
  return 0;
}

// Run tests and main
console.log("=== Running Local Tests ===\n");
runTests();

console.log("\n=== Running Server Tests ===\n");
main();


/*

/////
///// Expected Output
/////

=== Running Local Tests ===

Running Expression Tests

Test 1 - Basic Operations:
Original: ((2 * x) + (3 * y))
Derivative (x): 2
Derivative (y): 3

Test 2 - Zero and One Simplifications:
Original: ((0 + x) * (y + 0))
Simplified: (x * y)

Test 3 - Nested Operations with Constants:
Original: ((1 + 2) * (x * y))
Simplified: (3 * (x * y))

Test 4 - Complex Nested Expressions:
Original: (((2 + 3) * x) + ((4 + 5) * y))
Derivative (x): 5
Derivative (y): 9

Test 5 - Multiple Levels of Nesting:
Original: (((2 * x) + 3) * ((4 * y) + 5))
Derivative (x): (2 * ((4 * y) + 5))
Derivative (y): (((2 * x) + 3) * 4)

Test 6 - Complex Simplification Cases:
Original: (((0 * x) + 1) * ((2 * y) + 0))
Simplified: (2 * y)

=== Running Server Tests ===

Starting Expression Server Tests

Test 1 - Basic Expression:
..
Expression: x
Derivatives:
d/dx: 1
d/dy: 0

Test 2 - Complex Expression:
..
Expression: 5
Derivatives:
d/dx: 0
d/dy: 0
Simplified: 5

Test 3 - Multiple Expressions:
...................
Expression: (y + (((5 * 7) * 1) + (y * x)))
Derivatives:
d/dx: y
d/dy: (1 + x)
Simplified: (y + (35 + (y * x)))

Expression Analysis:
Number of operations: 5
Maximum nesting level: 4


// Other Cool Example :
Test 3 - Multiple Expressions:
........
Expression: (y * y)
Derivatives:
d/dx: 0
d/dy: (y + y)
Simplified: (y * y)

Expression Analysis:
Number of operations: 1
Maximum nesting level: 1


// One more Example *just in case*

Expression 3: ((8 + (y + (y + (((x + y) + (y + (3 * (y + (3 * 8))))) + y)))) + 5)
Derivatives:
d/dx: 1
d/dy: 8
Simplified: ((8 + (y + (y + (((x + y) + (y + (3 * (y + 24)))) + y)))) + 5)

Expression Analysis:
Number of operations: 11
Maximum nesting level: 10
*/