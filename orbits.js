import {loadCSV} from "./utils.js"

const Rz = (a) => [
    [Math.cos(a), -Math.sin(a), 0],
    [Math.sin(a),  Math.cos(a), 0],
    [0, 0, 1]
];

const Rx = (a) => [
    [1, 0, 0],
    [0, Math.cos(a), -Math.sin(a)],
    [0, Math.sin(a),  Math.cos(a)]
];

const applyMatrix = (R, v) => ([
    R[0][0]*v[0] + R[0][1]*v[1] + R[0][2]*v[2],
    R[1][0]*v[0] + R[1][1]*v[1] + R[1][2]*v[2],
    R[2][0]*v[0] + R[2][1]*v[1] + R[2][2]*v[2]
]);


export class Orbit {
    constructor(parent, a,e,i,o,w,M) {
        this.parent = parent
        this.a = a
        this.e = e
        this.i = i
        this.o = o
        this.w = w
        this.M = M
    }

    get period() {
        return 2 * Math.PI * Math.sqrt(this.a ** 3 / this.parent.GM)
    }

    calculate_E_from_M(Mt, tol=1e-8) {
        let E = Mt
        for (let n=0; n<10; n++) {
            let f = E - this.e * Math.sin(E) - Mt
            let fp = 1 - this.e * Math.cos(E)
            let Enew = E - f/fp
            if (Math.abs(Enew - E) < tol) {
                return Enew
            }
            E = Enew
        }
        throw new Error("Failed to converge on solution for E(t)")
    }

    to_local_cartesian(et) {
        const n = (2 * Math.PI) / this.period;
        const Mt = et.map(t => (this.M + n * t) % (2 * Math.PI));
        const Et = Mt.map(M => this.calculate_E_from_M(M));
        const vt = Et.map(E =>
            2 * Math.atan2(
                Math.sqrt(1 + this.e) * Math.sin(E / 2),
                Math.sqrt(1 - this.e) * Math.cos(E / 2)
            )
        );

        const d = Et.map(E => this.a * (1 - this.e * Math.cos(E)));

        // orbital plane coords
        const ox = [];
        const oy = [];
        const oz = [];
        for (let i = 0; i < Et.length; i++) {
            ox.push(d[i] * Math.cos(vt[i]));
            oy.push(d[i] * Math.sin(vt[i]));
            oz.push(0);
        }
        const result = [];
        for (let i = 0; i < ox.length; i++) {
            let v = [ox[i], oy[i], oz[i]];
            v = applyMatrix(Rz(-this.o), v);
            v = applyMatrix(Rx(-this.i), v);
            v = applyMatrix(Rz(-this.w), v);
            result.push(v);
        }

        return result;
    }

    to_semilocal_cartesian(et) {
        const local = this.to_local_cartesian(et)
        let start = et[0]
        let offset;
        if (this.parent && this.parent.name !== "Kerbol") {
            offset = this.parent.orbit.to_semilocal_cartesian([start]);
        } else {
            offset = et.map(() => [0, 0, 0]);
        }
        const result = [];
        for (let i = 0; i < et.length; i++) {
            result.push([
                local[i][0] + offset[0][0],
                local[i][1] + offset[0][1],
                local[i][2] + offset[0][2]
            ]);
        }
        return result;
    }

    to_global_cartesian(et) {
        const local = this.to_local_cartesian(et);
        let offset;
        if (this.parent && this.parent.name !== "Kerbol") {
            offset = this.parent.orbit.to_global_cartesian(et);
        } else {
            offset = et.map(() => [0, 0, 0]);
        }
        const result = [];
        for (let i = 0; i < et.length; i++) {
            result.push([
                local[i][0] + offset[i][0],
                local[i][1] + offset[i][1],
                local[i][2] + offset[i][2]
            ]);
        }
        return result;
    }

    get_whole_orbit_et(start, segments=100) {
        let ets = []
        for (let i=0; i<segments; i++) {
            let t = i * this.period / segments
            ets.push(t)
        }
        return ets
    }
}

export class Orbiter {
    constructor(name, parent_body, GM, orbit, colour) {
        this.name = name
        this.parent_body = parent_body
        this.GM = GM
        this.orbit = orbit
        this.colour = colour
    }
}

export class Planet extends Orbiter {
    constructor(name, parent_body, GM, orbit, colour, radius) {
        super(name, parent_body, GM, orbit, colour);
        this.radius = radius;
    }
}



function read_planet_data() {
    const bodies = new Map();
    const data = loadCSV("./planet_data.csv")
    for (const row of data) {
        const colour = BABYLON.Color4.FromColor3(BABYLON.Color3.FromHexString(row.colour),1);
        let orbit = new Orbit(
            null,
            Number(row.a),
            Number(row.e),
            Number(row.i) * Math.PI/180,
            Number(row.o) * Math.PI/180,
            Number(row.w) * Math.PI/180,
            Number(row.M),
        )
        let body = new Planet(
            row.name,
            row.parent_body,
            Number(row.GM),
            orbit,
            colour,
            Number(row.radius)
        )
        bodies.set(row.name, body);
    }

    for (const row of data) {
        const body = bodies.get(row.name);
        body.orbit.parent = bodies.get(body.parent_body)
        body.parent_body = bodies.get(body.parent_body)
    }
    return bodies
}

export const planets = read_planet_data()