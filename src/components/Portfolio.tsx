import About from "./sections/About";
import Projects from "./sections/Projects";
import Skills from "./sections/Skills";
import Experience from "./sections/Experience";
import Contact from "./sections/Contact";
import Footer from "./sections/Footer";
import styles from "./Portfolio.module.css";

/** The portfolio sections below the cave, in normal page scroll. */
export default function Portfolio() {
  return (
    <div className={styles.root}>
      {/* the cave's last frame melts into the page */}
      <div className={styles.fade} aria-hidden="true" />
      <About />
      <Projects />
      <Skills />
      <Experience />
      <Contact />
      <Footer />
    </div>
  );
}
