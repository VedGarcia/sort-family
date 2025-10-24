import { useState, useEffect } from "react";
import DecryptedText from "./components/utilities/DecryptedText";
import { motion, AnimatePresence, useCycle } from "framer-motion";
import bg from "./assets/img/fondo.webp";
import comenzar from "./assets/img/comenzar.webp";
import ganador from "./assets/img/ganador.webp";
import Modal from "./components/Modal";
import Confetti from "react-confetti";
import sorteo from "./assets/img/sorteopremios.webp";

// Contenedores variantes para AnimatePresence
const containerVariants = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.5 } },
  exit: { opacity: 0, scale: 0.8, transition: { duration: 0.3 } },
};

// Variantes para el botón
const buttonVariants = {
  active: { scale: 1, opacity: 1 },
  hidden: { scale: 0.8, opacity: 0, transition: { duration: 0.3 } },
  tap: { scale: 0.95 },
};

const App: React.FC = () => {
  const [modal, setModal] = useState(false);
  const [input1, setInput1] = useState<number>(0);
  const [input2, setInput2] = useState<number>(0);
  const [range, setRange] = useState<number[]>([]);
  const [sort, setSort] = useState<number>(0);
  const [celebrate, setCelebrate] = useState<boolean>(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [animating, setAnimating] = useState<boolean>(false);
  const [decrypting, setDecrypting] = useState<boolean>(false);
  const [showWinnerImage, setShowWinnerImage] = useState<boolean>(false);
  const [buttonState, cycleButtonState] = useCycle("active", "hidden");

  useEffect(() => {
    setWindowSize({ width: window.innerWidth, height: window.innerHeight });
  }, []);

  useEffect(() => {
    if (sort !== 0 && animating) {
      setDecrypting(true);
      setShowWinnerImage(false);

      const animationDuration = 15300;

      const winnerTimeout = setTimeout(() => {
        setDecrypting(false); // Detiene el bucle y revela el número real
        setShowWinnerImage(true); // Muestra la imagen del ganador
        setCelebrate(true);
      }, animationDuration);

      const endTimeout = setTimeout(() => {
        setAnimating(false); // Marca el fin del estado de animación general
        cycleButtonState(); // Muestra el botón de nuevo
        setCelebrate(false); // Oculta el confeti
        setRange((prev) => [...prev, sort]);
      }, animationDuration + 9000);

      return () => {
        clearTimeout(winnerTimeout);
        clearTimeout(endTimeout);
      };
    }
  }, [sort, animating, cycleButtonState]);

  const toggleModal = () => setModal(!modal);
  const handleInput1 = (e: React.ChangeEvent<HTMLInputElement>) =>
    setInput1(Number(e.target.value));
  const handleInput2 = (e: React.ChangeEvent<HTMLInputElement>) =>
    setInput2(Number(e.target.value));
  const numberRandom = (max: number, min: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  const handlerSort = () => {
    if (input1 && input2 && !animating) {
      let newSort;
      do {
        newSort = numberRandom(input1, input2);
      } while (range.includes(newSort));
      setSort(newSort);
      setAnimating(true);
      cycleButtonState();
    }
  };

  return (
    <main className="relative flex flex-col min-h-screen overflow-hidden text-center bg-linear-to-tr from-stone-800 via-black to-violet-950">
      <div
        style={{ backgroundImage: `url(${bg})` }}
        className="absolute inset-0 bg-cover bg-center"
      />
      {celebrate && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          className="z-50"
        />
      )}
      <div className="relative z-10 flex flex-col items-center justify-start pt-20 w-full mx-auto">
        <Modal
          modal={modal}
          toggleModal={toggleModal}
          handleInput1={handleInput1}
          handleInput2={handleInput2}
        />
        <section className="w-full flex flex-col items-center justify-start h-[600px] relative">
          <div className="relative flex flex-col items-center justify-center w-full h-full">
            <AnimatePresence mode="wait">
              {!animating && sort === 0 && (
                <motion.img
                  key="sorteo-logo"
                  src={sorteo}
                  alt="Sorteo"
                  className="w-4xl m-6"
                  variants={containerVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                />
              )}
              {(animating || sort !== 0) && (
                <motion.div
                  key="sorteo-resultado"
                  className="flex flex-col items-center justify-center"
                  variants={containerVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  {/* CORRECCIÓN DE LAYOUT: Contenedor para la imagen del ganador */}
                  <div className="h-48 flex items-end">
                    {" "}
                    {/* Espacio reservado para la imagen */}
                    <AnimatePresence>
                      {showWinnerImage && (
                        <motion.img
                          key="ganador-img"
                          src={ganador}
                          alt="Ganador"
                          className="w-xl" // Se eliminó 'absolute' y 'mt-32'
                          variants={containerVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                        />
                      )}
                    </AnimatePresence>
                  </div>

                  {/* CORRECCIÓN DE LAYOUT: Contenedor para el número */}
                  <div className="h-[300px] flex items-center justify-center">
                    {" "}
                    {/* Se eliminó el margen negativo */}
                    <p className="text-[16rem] text-white font-bold drop-shadow-xl tracking-wide leading-none">
                      <DecryptedText
                        text={sort.toString()}
                        startAnimation={decrypting}
                        speed={100}
                        revealDirection="end"
                        characters="0123456789" // Puedes expandir esto
                        encryptedClassName="text-purple-400" // Ejemplo de clase para el efecto
                        className="text-white"
                      />
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <motion.button
            className="w-3xl absolute bottom-0"
            onClick={handlerSort}
            variants={buttonVariants}
            animate={buttonState}
            whileTap="tap"
            disabled={animating}
          >
            <img
              src={comenzar}
              alt="Comenzar Sorteo"
              className="w-full cursor-pointer"
            />
          </motion.button>
        </section>
      </div>
    </main>
  );
};

export default App;
