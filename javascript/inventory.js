const fs = require('fs');
const path = require('path');

// 1. Custom Exception
class InvalidItemError extends Error {
    constructor(message) {
        super(message);
        this.name = 'InvalidItemError';
    }
}

// 2. Base Class
class Item {
    constructor(name, quantity, value) {
        this.name = name;
        this.quantity = quantity;
        this.value = value;
    }

    totalValue() {
        return this.quantity * this.value;
    }

    toJSON() {
        return {
            type: 'Item',
            name: this.name,
            quantity: this.quantity,
            value: this.value,
        };
    }
}

// 3. Subclass overriding behavior
class PerishableItem extends Item {
    constructor(name, quantity, value, discount = 0.2) {
        super(name, quantity, value);
        this.discount = discount;
    }

    // Override: apply discount for expiring items
    totalValue() {
        return this.quantity * this.value * (1 - this.discount);
    }

    toJSON() {
        return {
            ...super.toJSON(),
            type: 'PerishableItem',
            discount: this.discount,
        };
    }
}

// 4. Inventory Manager
class Inventory {
    constructor(filename = 'inventory.json') {
        this.file = path.join(__dirname, filename);
        this.items = [];
        this.load();
    }

    load() {
        if (fs.existsSync(this.file)) {
            const raw = fs.readFileSync(this.file, 'utf-8');
            const data = JSON.parse(raw);
            this.items = data.map(d =>
                d.type === 'PerishableItem'
                    ? new PerishableItem(d.name, d.quantity, d.value, d.discount)
                    : new Item(d.name, d.quantity, d.value)
            );
        }
    }

    save() {
        fs.writeFileSync(
            this.file,
            JSON.stringify(this.items.map(i => i.toJSON()), null, 2)
        );
    }

    add(name, quantity, value) {
        if (!name || typeof name !== 'string') {
            throw new InvalidItemError('Item name must be a non-empty string.');
        }
        if (quantity < 0 || value < 0) {
            throw new InvalidItemError('Quantity and value cannot be negative.');
        }

        const item = new Item(name, quantity, value);
        this.items.push(item);
        this.save();

        if (quantity === 0) {
            throw new InvalidItemError('Quantity must be positive (0 is invalid).');
        }
    }

    remove(name) {
        this.items = this.items.filter(i => i.name !== name);
        this.save();
    }

    listItems() {
        if (this.items.length === 0) {
            console.log('Inventory is empty.');
        } else {
            for (const i of this.items) {
                console.log(`${i.name}: qty=${i.quantity}, value=${i.value}, total=${i.totalValue()}`);
            }
        }
    }
}

// 5. Entry point / Checklist runner
const inv = new Inventory();
const args = process.argv.slice(2);

try {
    if (args.length === 0 || args[0] === 'checklist') {
        try {
            inv.add('book', 2, 12.5);
        } catch (e) {
            if (e instanceof InvalidItemError) console.log(`[Handled Error] ${e.message}`);
            else throw e;
        }

        try {
            inv.add('widget', 0, 5.0);
        } catch (e) {
            if (e instanceof InvalidItemError) console.log(`[Handled Error] ${e.message}`);
            else throw e;
        }

        inv.remove('book');
        inv.listItems();

    } else if (args[0] === 'list') {
        inv.listItems();

    } else if (args[0] === 'add' && args.length === 4) {
        inv.add(args[1], Number(args[2]), Number(args[3]));

    } else if (args[0] === 'remove' && args.length === 2) {
        inv.remove(args[1]);

    } else {
        console.log('Usage: node inventory.js [checklist | list | add name qty value | remove name]');
    }
} catch (e) {
    if (e instanceof InvalidItemError) {
        console.log(`[Handled Error] ${e.message}`);
    } else {
        console.log(`[Top-level Error] ${e.message}`);
    }
}