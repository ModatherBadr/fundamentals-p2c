import json
import os
import sys
from typing import List

# 1. Custom Exception
class InvalidItemError(Exception):
    pass

# 2. Base Class
class Item:
    def __init__(self, name: str, quantity: int, value: float):
        self.name = name
        self.quantity = quantity
        self.value = value

    def total_value(self) -> float:
        return self.quantity * self.value

    def to_dict(self) -> dict:
        return {
            "type": "Item",
            "name": self.name,
            "quantity": self.quantity,
            "value": self.value
        }

# 3. Subclass overriding behavior
class PerishableItem(Item):
    def __init__(self, name: str, quantity: int, value: float, discount: float = 0.2):
        super().__init__(name, quantity, value)
        self.discount = discount

    # Override: apply discount for expiring items
    def total_value(self) -> float:
        return self.quantity * self.value * (1 - self.discount)

    def to_dict(self) -> dict:
        d = super().to_dict()
        d["type"] = "PerishableItem"
        d["discount"] = self.discount
        return d

# 4. Inventory Manager
class Inventory:
    FILE = "inventory.json"

    def __init__(self):
        self.items: List[Item] = []
        self.load()

    def load(self):
        if os.path.exists(self.FILE):
            with open(self.FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                for d in data:
                    if d.get("type") == "PerishableItem":
                        self.items.append(
                            PerishableItem(d["name"], d["quantity"], d["value"], d["discount"])
                        )
                    else:
                        self.items.append(
                            Item(d["name"], d["quantity"], d["value"])
                        )

    def save(self):
        with open(self.FILE, "w", encoding="utf-8") as f:
            json.dump([i.to_dict() for i in self.items], f, indent=2)

    def add(self, name: str, quantity: int, value: float):
        if not name or not isinstance(name, str):
            raise InvalidItemError("Item name must be a non-empty string.")
        if quantity < 0 or value < 0:
            raise InvalidItemError("Quantity and value cannot be negative.")
        
        item = Item(name, quantity, value)
        self.items.append(item)
        self.save()

        if quantity == 0:
            raise InvalidItemError("Quantity must be positive (0 is invalid).")

    def remove(self, name: str):
        self.items = [i for i in self.items if i.name != name]
        self.save()

    def list_items(self):
        if not self.items:
            print("Inventory is empty.")
        for i in self.items:
            print(f"{i.name}: qty={i.quantity}, value={i.value}, total={i.total_value()}")

# 5. Entry point / Checklist runner
if __name__ == "__main__":
    inv = Inventory()
    args = sys.argv[1:]

    try:
        if not args or args[0] == "checklist":
            try:
                inv.add("book", 2, 12.5)
            except InvalidItemError as e:
                print(f"[Handled Error] {e}")

            try:
                inv.add("widget", 0, 5.0)
            except InvalidItemError as e:
                print(f"[Handled Error] {e}")

            inv.remove("book")
            inv.list_items()

        elif args[0] == "list":
            inv.list_items()

        elif args[0] == "add" and len(args) == 4:
            inv.add(args[1], int(args[2]), float(args[3]))

        elif args[0] == "remove" and len(args) == 2:
            inv.remove(args[1])

        else:
            print("Usage: python inventory.py [checklist | list | add name qty value | remove name]")
    except InvalidItemError as e:
        print(f"[Handled Error] {e}")
    except Exception as e:
        print(f"[Top-level Error] {e}")