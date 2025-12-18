document.addEventListener("DOMContentLoaded", () => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis();
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    const config = {
        gravity: { x: 0, y: 1 },
        restitution: 0.5,
        friction: 0.2,
        frictionAir: 0.02,
        density: 0.002,
        wallThickness: 200,
        mouseStiffness: 0.95
    };

    let engine, runner, mouseConstraint;
    const bodies = [];

    function initPhysics(container) {
        engine = Matter.Engine.create();
        engine.gravity = config.gravity;

        const { width, height } = container.getBoundingClientRect();
        const w = config.wallThickness;

        Matter.World.add(engine.world, [
            Matter.Bodies.rectangle(width / 2, height + w / 2, width + w * 2, w, { isStatic: true }),
            Matter.Bodies.rectangle(-w / 2, height / 2, w, height * 2, { isStatic: true }),
            Matter.Bodies.rectangle(width + w / 2, height / 2, w, height * 2, { isStatic: true })
        ]);

        container.querySelectorAll(".object").forEach((el, i) => {
            const r = el.getBoundingClientRect();

            const body = Matter.Bodies.rectangle(
                Math.random() * (width - r.width) + r.width / 2,
                -300 - i * 120,
                r.width,
                r.height,
                {
                    restitution: config.restitution,
                    friction: config.friction,
                    frictionAir: config.frictionAir,
                    density: config.density
                }
            );

            Matter.Body.setAngle(body, (Math.random() - 0.5) * Math.PI);

            bodies.push({ body, el, w: r.width, h: r.height });
            Matter.World.add(engine.world, body);
        });

        const mouse = Matter.Mouse.create(container);
        mouseConstraint = Matter.MouseConstraint.create(engine, {
            mouse,
            constraint: {
                stiffness: config.mouseStiffness,
                damping: 0.15,
                render: { visible: false }
            }
        });

        Matter.World.add(engine.world, mouseConstraint);

        /* IMPORTANT FIX
           Do NOT touch inertia
           Do NOT clamp position
           Do NOT fight the solver
        */

        Matter.Events.on(mouseConstraint, "startdrag", (e) => {
            Matter.Body.setAngularVelocity(e.body, 0);
        });

        runner = Matter.Runner.create();
        Matter.Runner.run(runner, engine);

        function update() {
            bodies.forEach(({ body, el, w, h }) => {
                el.style.left = body.position.x - w / 2 + "px";
                el.style.top = body.position.y - h / 2 + "px";
                el.style.transform = `rotate(${body.angle}rad)`;
            });
            requestAnimationFrame(update);
        }

        update();
    }

    ScrollTrigger.create({
        trigger: ".footer",
        start: "top bottom",
        once: true,
        onEnter: () => {
            const container = document.querySelector(".object-container");
            if (container) initPhysics(container);
        }
    });
});
