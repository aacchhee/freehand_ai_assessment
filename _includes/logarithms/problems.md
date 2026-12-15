## Problem 1b: Simplifying

```{math-exercise}
#| label: v24-1b-svar
#| vars: a, b
#| field-labels: Simplified expression
#| mode: custom
#| givens: |
#|   expr = (a*log(b) - log(b**2))/((a - 2)*log(sqrt(b)))
#| similar-data: expr
#| harder: An expression that needs three logarithm rules (a power, a root and a product or quotient inside the logarithms) and still simplifies to a number or one short term.
#| simpler: A quotient that needs one rule, for example a power inside one logarithm.
#| checker: |
#|   T = {
#|       "right": "Correct, and as simple as possible.",
#|       "simplify": "Your expression is equal to the given one, but it can be simplified further. Use the logarithm rules and look for a common factor in the numerator and the denominator.",
#|       "wrong": "This is not equal to the given expression. Check the logarithm rules: ln(b^k) = k·ln b, ln √b = ½·ln b, and a·ln b is not ln(ab).",
#|   }
#|   def check(response, symbols):
#|       a, b = symbols["a"], symbols["b"]
#|       given, f = response["variables"]["expr"], response["expressions"][0]
#|       if not f.free_symbols <= {a, b}:
#|           return {"score": 0, "feedback": T["wrong"]}
#|       # Exact equivalence for b > 0 (a is any real number): the difference of the
#|       # two expressions must be exactly zero, not just zero at sample points.
#|       pa, pb = Dummy("a"), Dummy("b", positive=True)
#|       try:
#|           difference = expand_log((f - given).subs({a: pa, b: pb}), force=True)
#|           if not (cancel(difference) == 0 or simplify(difference) == 0):
#|               return {"score": 0, "feedback": T["wrong"]}
#|       except (TypeError, ValueError, ZeroDivisionError, NotImplementedError):
#|           return {"score": 0, "feedback": T["wrong"]}
#|       # As simple as SymPy gets it with the logarithm rules for a, b > 0, in the
#|       # expanded (ln a + 2 ln b) or the combined (ln(a b^2)) form.
#|       pa, pb = Dummy("a", positive=True), Dummy("b", positive=True)
#|       simplest = simplify(expand_log(given.subs({a: pa, b: pb}), force=True))
#|       limit = max(count_ops(expand_log(simplest, force=True)), count_ops(logcombine(simplest, force=True)))
#|       if count_ops(f) > limit:
#|           return {"score": 0.5, "feedback": T["simplify"]}
#|       return {"score": 1, "feedback": T["right"]}
#| tests:
#|   - name: as simple as possible
#|     answers: [raw("2")]
#|     expect: correct
#|   - name: equal but not simplified
#|     answers: [raw("(a-2)/(1/2*a-1)")]
#|     expect: partial
#|     score: 0.5
#|   - name: a power taken out of the wrong logarithm
#|     answers: [raw("5/2*ln(b)")]
#|     expect: wrong
#|   - name: equal to the expression only at sample points
#|     answers: [raw("2+(a-3)*(a-1/2)*(a-5)*(a+3/2)*(a-7)*(a-4)*(a-9/4)")]
#|     expect: wrong
#|   - name: equal in the logarithm rules, as a quotient of logarithms
#|     answers: [raw("ln(b^2)/ln(b)")]
#|     expect: partial
#|     score: 0.5

Write as simply as possible:

$$\frac{a\cdot\ln b-\ln b^2}{(a-2)\cdot\ln\sqrt{b}}$$

Simplified expression: __[2]
```

::: {.ai-feedback #v24-1b profile="mathematics" image-upload="true" image-role="response" context="v24-1b-svar-question" reset-on-variant="v24-1b-fyll"}
**Show your working for 1b.** Upload a photo of what you wrote on paper.
:::

## Problem 3b: Derivative

```{math-exercise}
#| label: v24-3b-svar
#| vars: x
#| field-labels: Derivative
#| mode: custom
#| givens: |
#|   g = log(2*x**2 - 2*x**4)/2
#| similar-data: g
#| harder: The logarithm of a product or quotient, or a factor x in front of the logarithm, so the chain rule and the product or quotient rule are both needed; the derivative still simplifies to one fraction.
#| simpler: The logarithm of a linear or simple quadratic inner function, without a constant factor.
#| checker: |
#|   T = {
#|       "right": "Correct, and simplified.",
#|       "one_fraction": "Your derivative is right, but write it as one fraction.",
#|       "common_factor": "Your derivative is right, but the numerator and the denominator still have a common factor. Simplify further.",
#|       "inner": "Check the chain rule: the derivative of ln u is u′/u. Did you multiply by the derivative of the inner function u?",
#|       "factor": "Almost: check what happens to the constant factor in front of the logarithm.",
#|       "outer": "You have the derivative of the inner function, but the derivative of ln u is u′/u. What must you divide by?",
#|       "wrong": "This is not the derivative. Check the rules you need: the chain rule (the derivative of ln u is u′/u), the product rule, and constant factors.",
#|   }
#|   def check(response, symbols):
#|       from sympy import degree, gcd
#|       x = symbols["x"]
#|       g, f = response["variables"]["g"], response["expressions"][0]
#|       target = diff(g, x)
#|       def equal(h, k):
#|           # Exact equivalence: the difference must be exactly zero. cancel decides
#|           # rational functions; simplify is the fallback for other expressions.
#|           try:
#|               difference = h - k
#|               return cancel(difference) == 0 or simplify(difference) == 0
#|           except (TypeError, ValueError, ZeroDivisionError, NotImplementedError):
#|               return False
#|       if not f.free_symbols <= {x}:
#|           return {"score": 0, "feedback": T["wrong"]}
#|       if equal(f, target):
#|           simplest = cancel(target)
#|           if simplest.is_rational_function(x):
#|               if f.is_Add and not simplest.is_polynomial(x):
#|                   return {"score": 0.5, "feedback": T["one_fraction"]}
#|               numerator, denominator = f.as_numer_denom()
#|               try:
#|                   common = degree(gcd(expand(numerator), expand(denominator)), x) > 0
#|               except Exception:
#|                   common = False
#|               if common:
#|                   return {"score": 0.5, "feedback": T["common_factor"]}
#|           return {"score": 1, "feedback": T["right"]}
#|       # Typical slips with g = c*ln(u): the inner derivative or the factor c.
#|       c, rest = g.as_coeff_Mul()
#|       if rest.func == log:
#|           u = rest.args[0]
#|           slips = [(c/u, "inner"), (1/u, "inner"), (c*diff(u, x), "outer"), (diff(u, x), "outer")]
#|           if c != 1:
#|               slips.append((target/c, "factor"))
#|           for h, key in slips:
#|               if equal(f, h):
#|                   return {"score": 0, "feedback": T[key]}
#|       return {"score": 0, "feedback": T["wrong"]}
#| tests:
#|   - name: simplified fraction
#|     answers: [raw("(1-2x^2)/(x(1+x)(1-x))")]
#|     expect: correct
#|   - name: common factor left
#|     answers: [raw("(2x-4x^3)/(2x^2-2x^4)")]
#|     expect: partial
#|     score: 0.5
#|   - name: inner derivative missing
#|     answers: [raw("1/(4x^2-4x^4)")]
#|     expect: wrong
#|   - name: equal to the derivative only at sample points, as a sum
#|     answers: [raw("(1-2x^2)/(x-x^3)+(x-1/3)*(x+1/2)*(x-7/10)*(x+9/10)*(x-1/5)*(x-2)*(x-3)*(x+2)*(x-5/2)*(x-7)")]
#|     expect: wrong
#|   - name: equal to the derivative only at sample points, as one fraction
#|     answers: [raw("(6000*x**13 - 74000*x**12 + 228480*x**11 + 163836*x**10 - 1552099*x**9 + 992250*x**8 + 2486091*x**7 - 2159392*x**6 - 1296561*x**5 + 1267650*x**4 + 101629*x**3 - 178344*x**2 + 26460*x - 6000)/(6000*x**3 - 6000*x)")]
#|     expect: wrong

Differentiate the function and simplify the answer as far as possible.

$$g(x)=\frac{1}{2}\ln\left(2x^2-2x^4\right)$$

$g'(x)=$ __[(1-2*x^2)/(x-x^3)]
```

::: {.ai-feedback #v24-3b profile="mathematics" image-upload="true" image-role="response" context="v24-3b-svar-question" reset-on-variant="v24-3b-fyll"}
**Show your working for 3b.** Upload a photo of what you wrote on paper.
:::

## Problem 3c: Tangent

```{math-exercise}
#| label: v24-3c-svar
#| vars: x, e
#| field-labels: Tangent
#| mode: custom
#| givens: |
#|   h = x*log(x)
#|   x0 = E
#| similar-data: h, x0
#| harder: A function such as x²·ln x or ln(x²+1) at a point where the value and the slope are exact but not whole numbers.
#| simpler: h(x) = ln x or a power of x, at a point such as x = 1 or x = e.
#| checker: |
#|   T = {
#|       "right": "Correct: the line has the right slope and passes through the point of tangency.",
#|       "exact": "The line is right, but the problem asks for exact values. Write e, ln 2 and so on instead of decimal numbers.",
#|       "slope": "The line passes through the point of tangency, but the slope is wrong. The slope is the derivative at that point: check the derivative (product rule, chain rule).",
#|       "point": "The slope is right, but the line does not pass through the point of tangency. Check the function value at the point and the one-point formula.",
#|       "line": "A tangent is a straight line. Write it in the form y = ax + b.",
#|       "symbols": "Use only x and numbers such as e in the answer: write the right-hand side of y = ….",
#|       "wrong": "This is not the tangent. Find the slope (the derivative at the point) and the point (x₀, h(x₀)), and use the one-point formula y − y₁ = a(x − x₁).",
#|   }
#|   def check(response, symbols):
#|       x = symbols["x"]
#|       h, x0 = response["variables"]["h"], response["variables"]["x0"]
#|       f = response["expressions"][0].subs(symbols["e"], E)
#|       if not f.free_symbols <= {x}:
#|           return {"score": 0, "feedback": T["symbols"]}
#|       def zero(value):
#|           return value == 0 or simplify(value) == 0
#|       try:
#|           if not zero(diff(f, x, 2)):
#|               return {"score": 0, "feedback": T["line"]}
#|           slope, point = diff(h, x).subs(x, x0), h.subs(x, x0)
#|           if f.has(Float):
#|               # A decimal answer is compared with a tolerance.
#|               slope_ok = abs(N(diff(f, x)) - N(slope)) < 1e-6 * max(1, abs(N(slope)))
#|               through_ok = abs(N(f.subs(x, x0)) - N(point)) < 1e-6 * max(1, abs(N(point)))
#|           else:
#|               # An exact answer must have exactly the slope and the value of the tangent.
#|               slope_ok = zero(diff(f, x) - slope)
#|               through_ok = zero(f.subs(x, x0) - point)
#|       except (TypeError, ValueError, NotImplementedError):
#|           return {"score": 0, "feedback": T["wrong"]}
#|       if slope_ok and through_ok:
#|           if f.has(Float):
#|               return {"score": 0.5, "feedback": T["exact"]}
#|           return {"score": 1, "feedback": T["right"]}
#|       if through_ok:
#|           return {"score": 0, "feedback": T["slope"]}
#|       if slope_ok:
#|           return {"score": 0, "feedback": T["point"]}
#|       return {"score": 0, "feedback": T["wrong"]}
#| tests:
#|   - name: exact tangent
#|     answers: [raw("2x-e")]
#|     expect: correct
#|   - name: decimal instead of e
#|     answers: [raw("2x-2.718281829")]
#|     expect: partial
#|     score: 0.5
#|   - name: sign error in the product rule
#|     answers: [raw("e")]
#|     expect: wrong
#|   - name: intercept off by 1/10000000
#|     answers: [raw("2x-e+1/10000000")]
#|     expect: wrong
#|   - name: slope off by 1/10000000
#|     answers: [raw("(2+1/10000000)*(x-e)+e")]
#|     expect: wrong
#|   - name: exact tangent written through the point
#|     answers: [raw("2*(x-e)+e")]
#|     expect: correct

Find the equation of the tangent to the function

$$h(x)=x\ln x$$

through the point $\left(e,h(e)\right)$. Give the answer with exact values.

$y=$ __[2*x-E]
```

::: {.ai-feedback #v24-3c profile="mathematics" image-upload="true" image-role="response" context="v24-3c-svar-question" reset-on-variant="v24-3c-fyll"}
**Show your working for 3c.** Upload a photo of what you wrote on paper.
:::
