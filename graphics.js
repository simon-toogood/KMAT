

export const canvas = document.getElementById("renderCanvas");
export const engine = new BABYLON.Engine(canvas, true);
export const scale = 1e7


export function drawPlanet(scene, radius, x,y,z, colour, ismoon) {
    // Define sphere mesh
    var sphere = BABYLON.MeshBuilder.CreateSphere("sphere", {diameter:radius*2/scale}, scene);
    sphere.position.set(x/scale, z/scale, y/scale); 
    
    // Define mesh material
    const mat = new BABYLON.StandardMaterial("mat", scene);
    mat.diffuseColor = colour;
    mat.specularColor = new BABYLON.Color3(0, 0, 0);
    mat.ambientColor = colour;
    sphere.material = mat;

    // Camera-facing sprite for long-distance viewing
    const img = new BABYLON.GUI.Image("circle", "sprites/"+colour.toHexString(true).slice(1)+".png");
    img.width = "10px";
    img.height = "10px";
    img.zIndex = ismoon ? -1 : 0
    scene.ui.addControl(img);
    img.linkWithMesh(sphere);

    return sphere;
};

export function drawSpacecraft(scene, x,y,z) {
    const mesh = new BABYLON.MeshBuilder.CreateSphere("spk", {diameter:0.001, segments:2}, scene)
    mesh.position.set(x/scale, z/scale, y/scale); 
    const img = new BABYLON.GUI.Image("circle", "sprites/spacecraft.png");
    img.width = "16px";
    img.height = "16px";
    img.zIndex = 1
    scene.ui.addControl(img);
    img.linkWithMesh(mesh);
}

export function drawSun(scene, radius) {
    const sun_light = new BABYLON.PointLight(
        "sun_light",
        new BABYLON.Vector3(0, 0, 0),
        scene
    );
    const sun_mesh = BABYLON.MeshBuilder.CreateSphere(
        "sun_mesh",
        { diameter: radius*2/scale},
        scene
    );
    const mat = new BABYLON.StandardMaterial("mat", scene);
    mat.emissiveColor = new BABYLON.Color3(1, 1, 0);
    sun_mesh.material = mat;
    return sun_light;
};

export function drawOrbit(scene, locs, colour, connect_last=false, fade=0.5) {

    const points = locs.map(p =>
        new BABYLON.Vector3(p[0]/scale, p[2]/scale, p[1]/scale)
    );

    if (connect_last) {
        points.push(points[0])
    }

    const colours = points.map((_, i) => {
        const t = i / (points.length - 1);
        const r = colour.r * (1 - t * (1 - fade));
        const g = colour.g * (1 - t * (1 - fade));
        const b = colour.b * (1 - t * (1 - fade));
        return new BABYLON.Color4(r, g, b, 1);
    });

    console.log(colours)

    let orbit = BABYLON.MeshBuilder.CreateLines("orbit", {
        points: points,
        colors: colours,
        useVertexAlpha: true
    }, scene);

    return orbit;
};

function cameraSetup(scene) {
    const camera = new BABYLON.ArcRotateCamera(   
        "camera",
        0,
        0,
        2e11/scale,
        BABYLON.Vector3.Zero(),
        scene
    );
    camera.attachControl(canvas, true);
    camera.inputs.removeByType("ArcRotateCameraMouseWheelInput");
    camera.minZ = 0;   // near clipping plane
    camera.maxZ = 1e10;   // near clipping plane

    let zoom = Math.log(camera.radius);
    // const minZoom = Math.log(5);
    // const maxZoom = Math.log(100000);

    // wheel input
    scene.onPointerObservable.add((eventData) => {
        if (eventData.type === BABYLON.PointerEventTypes.POINTERWHEEL) {
            const evt = eventData.event;
            zoom += evt.deltaY * 0.001;
            // zoom = BABYLON.Scalar.Clamp(zoom, minZoom, maxZoom);
            camera.radius = Math.exp(zoom);
        }
    });

    return camera

}

const createScene = () => {
    const scene = new BABYLON.Scene(engine);
    scene.ambientColor = new BABYLON.Color3(0.2, 0.2, 0.2);
    scene.clearColor = new BABYLON.Color4(0, 0, 0, 1);

    const camera = cameraSetup(scene)

    scene.ui = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI("ui");

    return { scene, camera };
};

export const { scene, camera } = createScene();

engine.runRenderLoop(() => {
    scene.render();
});

window.addEventListener("resize", () => {
    engine.resize();
});


