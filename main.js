import * as Orbits from "./orbits.js";
import * as Graphics from "./graphics.js"
import * as Utils from "./utils.js"

// Draw each planet
for (const [name, body] of Orbits.planets.entries()) {
    //  Draw Kerbol
    if (body.name == "Kerbol") {
        Graphics.drawSun(
            Graphics.scene, 
            body.radius)
        continue
    }

    // Draw the orbit
    let ets = body.orbit.get_whole_orbit_et(0)
    let pos = body.orbit.to_semilocal_cartesian(ets)
    console.log(pos)
    Graphics.drawOrbit(
        Graphics.scene,
        pos,
        body.colour,
        true
    )

    // Draw the planet 
    Graphics.drawPlanet(
        Graphics.scene,
        body.radius, 
        pos[0][0], pos[0][1], pos[0][2],
        body.colour,
        body.parent_body.name != "Kerbol"
    ) 
}

// Example spacecraft 
let orb = new Orbits.Orbit(
    Orbits.planets.get("Mun"),
    1000000,0,0,0,0,0)

let spk = new Orbits.Orbiter(
    "spacecraft",
    orb.parent,
    0,
    orb,
    new BABYLON.Color3(1,1,1)
)

let ets = orb.get_whole_orbit_et(0)
let pos = orb.to_semilocal_cartesian(ets)
Graphics.drawOrbit(Graphics.scene, pos, spk.colour, true)
Graphics.drawSpacecraft(Graphics.scene, pos[0][0], pos[0][1], pos[0][2])


// Listener to change the currently selected body
const focusSelect = document.getElementById("focusSelect");
focusSelect.value = "Kerbol";
focusSelect.addEventListener("change", (event) => {
    let body = event.target.value;
    body = Orbits.planets.get(body)
    let target = body.orbit.to_global_cartesian([0])
    
    Graphics.camera.setTarget(
        new BABYLON.Vector3(
            target[0][0]/Graphics.scale,
            target[0][2]/Graphics.scale,
            target[0][1]/Graphics.scale));
});
