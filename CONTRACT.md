# CONTRACT.md

## Mandatory Checklist Outputs

### Python Output

```text
[Handled Error] Quantity must be positive (0 is invalid).
widget: qty=0, value=5.0, total=0.0
```

After restart (`python3 inventory.py list`):
```text
widget: qty=0, value=5.0, total=0.0
```

### JavaScript Output
```text
[Handled Error] Quantity must be positive (0 is invalid).
widget: qty=0, value=5.0, total=0.0
```

After restart (`node inventory.js list`):
```text
widget: qty=0, value=5.0, total=0.0
```

---

## Difference 1: Custom Exception Inheritance
**What differs:** Python subclasses `Exception` directly; JavaScript must subclass `Error`, call `super(message)`, and set `this.name`.

**Python snippet:**
```python
class InvalidItemError(Exception):
    pass
```

**JavaScript snippet:**
```javascript
class InvalidItemError extends Error {
  constructor(message) {
    super(message);
    this.name = 'InvalidItemError';
  }
}
```

**Why the languages differ:** Python's `Exception` stores positional args automatically and preserves the class name in tracebacks. In JS, built-in `Error` subclasses require explicit `super()` and `this.name` to keep the prototype chain intact.

---

## Difference 2: File Persistence API
**What differs:** Python uses `with open(...)` context manager; JavaScript uses synchronous `fs.readFileSync` / `fs.writeFileSync`.

**Python snippet:**
```python
with open(self.FILE, "w", encoding="utf-8") as f:
    json.dump([i.to_dict() for i in self.items], f, indent=2)
```

**JavaScript snippet:**
```javascript
fs.writeFileSync(this.file, JSON.stringify(this.items.map(i => i.toJSON()), null, 2));
```

**Why the languages differ:** Python has a built-in context manager protocol (`__enter__`/`__exit__`) that guarantees file closure. Node.js has no native `with` syntax, so synchronous `fs` calls are idiomatic for a CLI script.

---

## Difference 3: Method Override and Super Calls
**What differs:** Python uses `super().method()` and receives `self` implicitly; JS uses `super.method()` and object spread `...` to merge the parent's returned object.

**Python snippet:**
```python
def to_dict(self):
    d = super().to_dict()
    d["type"] = "PerishableItem"
    return d
```

**JavaScript snippet:**
```javascript
toJSON() {
  return { ...super.toJSON(), type: 'PerishableItem', discount: this.discount };
}
```

**Why the languages differ:** Python passes `self` as an implicit first argument; JavaScript uses dynamic `this` binding and object spread is the idiomatic merge syntax.