/**
 * Modular Weapon Registry.
 * Designed so new sword classes (katana, greatsword, rapier, dual blades, etc.)
 * can be registered later without changing core player or combat systems.
 */
class WeaponRegistry {
    constructor() {
        this._weapons = new Map();
    }

    register(weaponDef) {
        if (!weaponDef || !weaponDef.id) {
            throw new Error('Weapon definition must include a unique id');
        }
        this._weapons.set(weaponDef.id, weaponDef);
        return weaponDef;
    }

    get(id) {
        return this._weapons.get(id) || null;
    }

    list() {
        return Array.from(this._weapons.values());
    }
}

export const weaponRegistry = new WeaponRegistry();
