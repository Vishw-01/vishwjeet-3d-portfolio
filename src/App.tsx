import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Float, Html } from '@react-three/drei';
import { useRef, useState, useEffect } from 'react';
import type { Group } from 'three';
import * as THREE from 'three';
import './App.css';

// ========================================
// TECHNOLOGY PLANETS
// ========================================

const planets = [
  {
    name: 'React',
    color: '#06b6d4',
    size: 0.35,
    distance: 2.2,
    speed: 0.5,
    description:
      'Building interactive user interfaces using React components, hooks, and modern frontend development.',
  },
  {
    name: 'Python',
    color: '#facc15',
    size: 0.4,
    distance: 3.2,
    speed: 0.35,
    description:
      'Exploring Python programming, automation, artificial intelligence, and backend development.',
  },
  {
    name: 'JavaScript',
    color: '#f97316',
    size: 0.3,
    distance: 4.1,
    speed: 0.25,
    description:
      'Creating dynamic websites, interactive applications, and modern web experiences.',
  },
  {
    name: 'TypeScript',
    color: '#818cf8',
    size: 0.35,
    distance: 5,
    speed: 0.18,
    description:
      'Building maintainable React applications with type-safe JavaScript.',
  },
];

type Planet = (typeof planets)[number];

// ========================================
// INDIVIDUAL 3D PLANET
// ========================================

function TechPlanet({
  planet,
  selected,
  onSelect,
  registerPosition,
}: {
  planet: Planet;
  selected: boolean;
  onSelect: (name: string) => void;
  registerPosition: (name: string, position: THREE.Vector3) => void;
}) {
  const orbitRef = useRef<Group>(null);
  const planetRef = useRef<Group>(null);
  const angleRef = useRef(0);
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);
const glowRef = useRef<THREE.Mesh>(null);


useFrame((state, delta) => {
  // Pause orbit when hovered or when a planet is selected
  if (!selected && !hovered && orbitRef.current) {
    angleRef.current += delta * planet.speed;
    orbitRef.current.rotation.y = angleRef.current;
  }

  // Smooth planet enlargement
  if (meshRef.current) {
    const targetScale = hovered ? 1.5 : 1;

    const smoothFactor = 1 - Math.exp(-6 * delta);

    meshRef.current.scale.lerp(
      new THREE.Vector3(
        targetScale,
        targetScale,
        targetScale
      ),
      smoothFactor
    );
  }

  // Pulsating glow
  if (glowRef.current) {
    const pulse =
      1.3 + Math.sin(state.clock.elapsedTime * 3) * 0.08;

    glowRef.current.scale.setScalar(pulse);
  }

  // Register planet position for camera zoom
  if (planetRef.current) {
    const position = new THREE.Vector3();

    planetRef.current.getWorldPosition(position);

    registerPosition(planet.name, position);
  }
});

  return (
    <group ref={orbitRef}>
      <group
        ref={planetRef}
        position={[planet.distance, 0, 0]}
      >
        <Float
  speed={selected || hovered ? 0 : 2}
  rotationIntensity={selected || hovered ? 0 : 0.2}
  floatIntensity={selected || hovered ? 0 : 0.2}
>
          <mesh
  ref={meshRef}
  onClick={(event) => {
    event.stopPropagation();
    onSelect(planet.name);
  }}
  onPointerOver={(event) => {
    event.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  }}
  onPointerOut={(event) => {
    event.stopPropagation();
    setHovered(false);
    document.body.style.cursor = 'auto';
  }}
>
  <sphereGeometry args={[planet.size, 24, 24]} />

  <meshStandardMaterial
    color={planet.color}
    emissive={planet.color}
    emissiveIntensity={hovered ? 2 : 0.6}
    metalness={0.5}
    roughness={0.2}
  />
</mesh>

{/* Glowing Energy Halo */}
<mesh ref={glowRef} raycast={() => null}>
  <sphereGeometry args={[planet.size * 1.3, 32, 32]} />

  <meshBasicMaterial
    color={planet.color}
    transparent
    opacity={hovered ? 0.22 : 0.07}
    depthWrite={false}
    side={THREE.BackSide}
  />
</mesh>

          <Html
            center
            position={[0, planet.size + 0.35, 0]}
            distanceFactor={10}
          >
            <div className="planet-label">
              {planet.name}
            </div>
          </Html>
        </Float>
      </group>
    </group>
  );
}

function CameraController({
  selectedPlanet,
  planetPositions,
}: {
  selectedPlanet: string | null;
  planetPositions: React.RefObject<Map<string, THREE.Vector3>>;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  const defaultPosition = useRef(
    new THREE.Vector3(0, 5, 12)
  );

  const desiredPosition = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const selectedPosition = selectedPlanet
      ? planetPositions.current.get(selectedPlanet)
      : null;

    if (selectedPosition) {
      // Position camera slightly above and in front of planet
      desiredPosition.current
        .copy(selectedPosition)
        .add(new THREE.Vector3(0, 0.6, 2.5));

      desiredTarget.current.copy(selectedPosition);
    } else {
      // Return to original solar system view
      desiredPosition.current.copy(defaultPosition.current);
      desiredTarget.current.set(0, 0, 0);
    }

    // Frame-rate-independent smooth movement
    const smoothing = 1 - Math.exp(-2.2 * delta);

    camera.position.lerp(
      desiredPosition.current,
      smoothing
    );

    if (controlsRef.current) {
      controlsRef.current.target.lerp(
        desiredTarget.current,
        smoothing
      );

      controlsRef.current.update();
    } else {
      camera.lookAt(desiredTarget.current);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={!selectedPlanet}
      enableZoom={false}
      enablePan={false}
      minPolarAngle={0.3}
      maxPolarAngle={Math.PI - 0.3}
    />
  );
}

// ========================================
// ORBITAL RINGS
// ========================================

function OrbitRing({ radius }: { radius: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius, 0.008, 6, 96]} />

      <meshBasicMaterial
        color="#8b5cf6"
        transparent
        opacity={0.35}
      />
    </mesh>
  );
}

function FloatingBackground() {
  const groupRef = useRef<Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y =
        state.clock.elapsedTime * 0.015;
    }
  });

  const objects = [
    { position: [-7, 3, -5], color: '#7c3aed', size: 0.6 },
    { position: [7, -2, -6], color: '#06b6d4', size: 0.5 },
    { position: [-5, -4, -8], color: '#a855f7', size: 0.7 },
    { position: [5, 4, -7], color: '#22d3ee', size: 0.5 },
    { position: [0, 6, -10], color: '#8b5cf6', size: 0.8 },
  ];

  return (
    <group ref={groupRef}>
      {objects.map((object, index) => (
        <Float
          key={index}
          speed={1 + index * 0.2}
          rotationIntensity={0.6}
          floatIntensity={0.5}
        >
          <mesh
            position={object.position as [number, number, number]}
            raycast={() => null}
          >
            <icosahedronGeometry args={[object.size, 0]} />

            <meshStandardMaterial
              color={object.color}
              emissive={object.color}
              emissiveIntensity={0.6}
              wireframe
              transparent
              opacity={0.55}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function DigitalParticles() {
  const particles = useRef<THREE.Points>(null);

  const positions = useRef<Float32Array | null>(null);

  if (!positions.current) {
    const count = 200;
    const data = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      data[i * 3] = (Math.random() - 0.5) * 25;
      data[i * 3 + 1] = (Math.random() - 0.5) * 18;
      data[i * 3 + 2] = -5 - Math.random() * 12;
    }

    positions.current = data;
  }

  useFrame((_, delta) => {
    if (particles.current) {
      particles.current.rotation.y += delta * 0.005;
    }
  });

  return (
    <points ref={particles} raycast={() => null}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions.current, 3]}
        />
      </bufferGeometry>

      <pointsMaterial
        color="#a78bfa"
        size={0.035}
        transparent
        opacity={0.65}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

// ========================================
// COMPLETE 3D SOLAR SYSTEM
// ========================================

function TechnologySolarSystem({
  selectedPlanet,
  onSelect,
  planetPositions,
}: {
  selectedPlanet: string | null;
  onSelect: (name: string) => void;
  planetPositions: React.RefObject<Map<string, THREE.Vector3>>;
}) {
  return (
    <group rotation={[0.25, 0, 0]}>
      <Float speed={1.5} rotationIntensity={0.2}>
        <mesh>
          <sphereGeometry args={[0.85, 32, 32]} />
          <meshStandardMaterial
            color="#7c3aed"
            emissive="#7c3aed"
            emissiveIntensity={1.5}
          />
        </mesh>

        <Html center>
          <div className="ai-label">AI</div>
        </Html>
      </Float>

      {planets.map((planet) => (
        <OrbitRing
          key={`orbit-${planet.name}`}
          radius={planet.distance}
        />
      ))}

      {planets.map((planet) => (
        <TechPlanet
          key={planet.name}
          planet={planet}
          selected={
            selectedPlanet !== null
          }
          onSelect={onSelect}
          registerPosition={(name, position) => {
            planetPositions.current?.set(name, position);
          }}
        />
      ))}
    </group>
  );
}

// ========================================
// MAIN PORTFOLIO APPLICATION
// ========================================

function ScrollAnimations() {
  useEffect(() => {
    const elements = document.querySelectorAll(
      '.about-section, .skills-section, .projects-section, .experience-section, .contact-section'
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return null;
}

export default function App() {
  const [selectedPlanet, setSelectedPlanet] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState('home');

useEffect(() => {
  const sectionIds = [
    'home',
    'about',
    'skills',
    'experience',
    'projects',
    'contact',
  ];

  const updateActiveSection = () => {
    const scrollPosition = window.scrollY + 160;
  
    let currentSection = 'home';
  
    // Detect whether the user has reached the bottom
    const isAtBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 30;
  
    if (isAtBottom) {
      setActiveSection('contact');
      return;
    }
  
    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
  
      if (section && section.offsetTop <= scrollPosition) {
        currentSection = id;
      }
    });
  
    setActiveSection(currentSection);
  };

  window.addEventListener('scroll', updateActiveSection, {
    passive: true,
  });

  updateActiveSection();

  return () => {
    window.removeEventListener('scroll', updateActiveSection);
  };
}, []);


const planetPositions = useRef<Map<string, THREE.Vector3>>(
  new Map()
);

const selectedPlanetData = planets.find(
  (planet) => planet.name === selectedPlanet
);

const downloadResume = async () => {
  try {
    const response = await fetch('/Vishwjeet_Singh_Resume.pdf');

    if (!response.ok) {
      throw new Error('Resume file not found');
    }

    const blob = await response.blob();

    if (blob.type !== 'application/pdf') {
      throw new Error('The server returned a non-PDF file');
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'Vishwjeet_Singh_Resume.pdf';

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error('Resume download failed:', error);
    alert('Unable to download the PDF. Please try View Resume.');
  }
};
  return (
    <div className="portfolio">
      <ScrollAnimations />

      {/* NAVIGATION BAR */}

      <nav className="navbar">
        <a href="#home" className="logo">
          VS<span>.</span>
        </a>

        <div className="nav-links">
  {[
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'contact', label: 'Contact' },
  ].map((item) => (
    <a
      key={item.id}
      href={`#${item.id}`}
      className={activeSection === item.id ? 'active' : ''}
      aria-current={activeSection === item.id ? 'location' : undefined}
    >
      {item.label}
    </a>
  ))}
</div>
      </nav>

      {/* HOME SECTION */}

      <div id="home" className="hero-content">

        <span className="welcome">
          WELCOME TO MY WORLD
        </span>

        <h1 className="glow-text">
          VISHWJEET SINGH
        </h1>

        <h2 className="typing-text">
          Software Engineer | React Developer
        </h2>

        <p className="description">
          I build modern, interactive, and creative web experiences.
        </p>

      </div>

      {/* 3D TECHNOLOGY SOLAR SYSTEM */}

<div className="canvas-container solar-container">
  <Canvas
  camera={{ position: [0, 5, 12], fov: 50 }}
  dpr={[1, 1.5]}
  gl={{
    antialias: true,
    powerPreference: 'high-performance',
  }}
>
    <ambientLight intensity={1} />

    <pointLight
      position={[0, 3, 5]}
      intensity={40}
      color="#a78bfa"
    />

    {/* Futuristic Background */}
<FloatingBackground />
<DigitalParticles />

    <TechnologySolarSystem
      selectedPlanet={selectedPlanet}
      onSelect={setSelectedPlanet}
      planetPositions={planetPositions}
    />

    <CameraController
      selectedPlanet={selectedPlanet}
      planetPositions={planetPositions}
    />
  </Canvas>

  {/* INFORMATION CARD OVERLAY */}
  {selectedPlanetData && (
    <div className="planet-info-overlay" role="region" aria-label={`${selectedPlanetData.name} information`}>
      <h2>{selectedPlanetData.name}</h2>

      <p>{selectedPlanetData.description}</p>

      <button
        type="button"
        onClick={() => setSelectedPlanet(null)}
      >
        ← Back to Solar System
      </button>
    </div>
  )}
</div>

      {/* EXPLORE PROJECTS BUTTON */}

      <div className="hero-buttons">
      <div className="resume-actions">
  {/* View Resume */}
  <a
    href="/Vishwjeet_Singh_Resume.pdf"
    target="_blank"
    rel="noopener noreferrer"
    className="resume-button"
  >
    📄 View Resume
  </a>

  {/* Download Resume */}
  <button
  type="button"
  onClick={downloadResume}
  className="resume-button"
>
  ⬇️ Download Resume
</button>
</div>

</div>

      {/* ABOUT SECTION */}

      <section id="about" className="about-section">

        <h2>About Me</h2>

        <p>
          Hi, I'm Vishwjeet Singh, a passionate Software Engineer
          who enjoys building modern and interactive web applications.
        </p>

        <p>
          I love exploring new technologies, solving problems,
          and creating engaging digital experiences.
        </p>

      </section>

      {/* SKILLS SECTION */}

      <section id="skills" className="skills-section">

        <h2>My Technical Skills</h2>

        <div className="skills-container">

          {[
            'React.js',
            'JavaScript',
            'TypeScript',
            'HTML5',
            'CSS3',
            'Three.js',
            'Git',
            'Web Development',
          ].map((skill) => (

            <div className="skill-card" key={skill}>

              <span>⚡</span>

              <h3>{skill}</h3>

            </div>

          ))}

        </div>

      </section>

      {/* PROFESSIONAL EXPERIENCE SECTION */}

<section id="experience" className="experience-section">
  <h2>Professional Experience</h2>

  <p className="experience-intro">
    My journey in software development and emerging technologies.
  </p>

  <div className="experience-timeline">
    <div className="experience-card">
      <div className="experience-dot" />

      <span className="experience-date">Present</span>

      <h3>Software Engineer</h3>

      <h4>Cognizant | Noida, India</h4>

      <p>
        Contributing to software development with a focus on
        frontend technologies and modern web applications.
      </p>

      <ul>
        <li>
          Developed reusable UI components using React.js.
        </li>
        <li>
          Contributed to frontend development of a Generative AI
          web application.
        </li>
        <li>
          Integrated frontend features with backend APIs.
        </li>
        <li>
          Gained experience with mainframe technologies.
        </li>
      </ul>

      <div className="experience-tech">
        <span>React.js</span>
        <span>JavaScript</span>
        <span>Frontend Development</span>
        <span>Generative AI</span>
      </div>
    </div>
  </div>
</section>

      {/* PROJECTS SECTION */}

      <section id="projects" className="projects-section">

        <h2>My Projects</h2>

        <p>
          Explore some of the applications I've been building.
        </p>

        <div className="projects-container">

          {[
            {
              title: 'Personal AI Assistant',
              description:
                'A React-based personal assistant with weather integration and planned task management features.',
              technologies:
                'React.js • JavaScript • API',
              link: '',
            },
            {
              title: '3D Portfolio Website',
              description:
                'An interactive portfolio featuring 3D animations, glowing effects, and responsive design.',
              technologies:
                'React • TypeScript • Three.js',
              link: '',
            },
          ].map((project) => (

            <div
              className="project-card"
              key={project.title}
            >

              <div className="project-icon">
                🚀
              </div>

              <h3>{project.title}</h3>

              <p>{project.description}</p>

              <span className="project-tech">
                {project.technologies}
              </span>

              {project.link ? (

                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-button"
                >
                  View Project
                </a>

              ) : (

                <span className="project-status">
                  Project link coming soon
                </span>

              )}

            </div>

          ))}

        </div>

      </section>

      {/* CONTACT SECTION */}

      <section id="contact" className="contact-section">

        <h2>Let's Connect 🚀</h2>

        <p>
          Have a project in mind or want to collaborate?
          Let's create something amazing together!
        </p>

        <div className="contact-buttons">

          <a href="mailto:your-email@example.com">
            📧 Email Me
          </a>

          <a
            href="https://www.linkedin.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            💼 LinkedIn
          </a>

          <a
            href="https://github.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            💻 GitHub
          </a>

        </div>

      </section>
      <footer className="portfolio-footer">
  <p>
    © {new Date().getFullYear()} Vishwjeet Singh.
    All Rights Reserved.
  </p>

  <p>
    Built with React, TypeScript & Three.js 💜
  </p>
</footer>

    </div>
  );
}