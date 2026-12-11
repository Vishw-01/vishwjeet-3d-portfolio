import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { useRef } from 'react';
import type { Group } from 'three';
import './App.css';

function DeveloperWorkspace() {
  const groupRef = useRef<Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime) * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Monitor frame */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[3.5, 2.2, 0.2]} />
        <meshStandardMaterial color="#17172e" />
      </mesh>

      {/* Glowing screen */}
      <mesh position={[0, 0.5, 0.12]}>
        <planeGeometry args={[3.2, 1.9]} />
        <meshStandardMaterial
          color="#7c3aed"
          emissive="#7c3aed"
          emissiveIntensity={0.6}
        />
      </mesh>

      {/* Monitor stand */}
      <mesh position={[0, -0.85, 0]}>
        <boxGeometry args={[0.2, 0.6, 0.2]} />
        <meshStandardMaterial color="#444466" />
      </mesh>

      {/* Monitor base */}
      <mesh position={[0, -1.15, 0]}>
        <boxGeometry args={[1.2, 0.1, 0.8]} />
        <meshStandardMaterial color="#222233" />
      </mesh>

      {/* Keyboard */}
      <mesh position={[0, -1.5, 0.8]}>
        <boxGeometry args={[2.5, 0.12, 0.8]} />
        <meshStandardMaterial color="#333344" metalness={0.5} />
      </mesh>
    </group>
  );
}

export default function App() {
  return (
    <div className="portfolio">
      <nav className="navbar">
        <a href="#home" className="logo">
          VS<span>.</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a href="#contact">Contact</a>
        </div>
      </nav>
      <div id="home" className="hero-content">
        <span className="welcome">WELCOME TO MY WORLD</span>

        <h1 className="glow-text">VISHWJEET SINGH</h1>

        <h2 className="typing-text">Software Engineer | React Developer</h2>

        <p className="description">
          I build modern, interactive, and creative web experiences.
        </p>
      </div>

      <div className="canvas-container">
        <Canvas camera={{ position: [0, 0, 6] }}>
          <ambientLight intensity={0.6} />
          <pointLight position={[5, 5, 5]} intensity={30} />
          <Stars radius={100} depth={50} count={3000} factor={4} />
          <DeveloperWorkspace />
          <OrbitControls enableZoom={false} />
        </Canvas>
      </div>

      <button
        onClick={() => {
          document.getElementById('projects')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }}
      >
        Explore My Projects
      </button>

      <section id="about" className="about-section">
        <h2>About Me</h2>

        <p>
          Hi, I'm Vishwjeet Singh, a passionate Software Engineer who enjoys
          building modern and interactive web applications.
        </p>

        <p>
          I love exploring new technologies, solving problems, and creating
          engaging digital experiences.
        </p>
      </section>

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

      <section id="projects" className="projects-section">
        <h2>My Projects</h2>
        <p>Explore some of the applications I've been building.</p>

        <div className="projects-container">
          {[
            {
              title: 'Personal AI Assistant',
              description:
                'A React-based personal assistant with weather integration and planned task management features.',
              technologies: 'React.js • JavaScript • API',
              link: '',
            },
            {
              title: '3D Portfolio Website',
              description:
                'An interactive portfolio featuring 3D animations, glowing effects, and responsive design.',
              technologies: 'React • TypeScript • Three.js',
              link: '',
            },
          ].map((project) => (
            <div className="project-card" key={project.title}>
              <div className="project-icon">🚀</div>

              <h3>{project.title}</h3>
              <p>{project.description}</p>

              <span className="project-tech">{project.technologies}</span>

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
                <span className="project-status">Project link coming soon</span>
              )}
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="contact-section">
        <h2>Let's Connect 🚀</h2>

        <p>
          Have a project in mind or want to collaborate? Let's create something
          amazing together!
        </p>

        <div className="contact-buttons">
          <a href="mailto:your-email@example.com">📧 Email Me</a>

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
    </div>
  );
}
