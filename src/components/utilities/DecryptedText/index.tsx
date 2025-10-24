import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface DecryptedTextProps {
  text: string;
  startAnimation: boolean;
  speed?: number;
  characters?: string;
  className?: string;
  parentClassName?: string;
  [key: string]: string | number | boolean | undefined;
}

export default function DecryptedText({
  text,
  startAnimation,
  speed = 100,
  characters = "0123456789",
  className = "",
  parentClassName = "",
  ...props
}: DecryptedTextProps) {
  const [displayText, setDisplayText] = useState("");

  useEffect(() => {
    // Si la animación NO está activa, muestra el número ganador real y detiene todo.
    if (!startAnimation) {
      setDisplayText(text);
      return;
    }

    // --- FASE DE BUCLE / GLITCH CONTINUO ---
    // Mientras startAnimation sea true, este intervalo seguirá corriendo.
    const interval = setInterval(() => {
      // Función que genera una cadena aleatoria con la misma longitud que el número ganador.
      const generateRandomText = (length: number) => {
        let result = "";
        for (let i = 0; i < length; i++) {
          result += characters[Math.floor(Math.random() * characters.length)];
        }
        return result;
      };

      // Actualiza constantemente el texto visible con una nueva cadena aleatoria.
      setDisplayText(generateRandomText(text.length));
    }, speed);

    // Cuando el componente se desmonte o startAnimation cambie, se limpia el intervalo.
    return () => clearInterval(interval);
  }, [startAnimation, text, speed, characters]);

  return (
    <motion.span
      className={`inline-block whitespace-pre-wrap ${parentClassName}`}
      {...props}
    >
      <span className="sr-only">{text}</span>
      {/* Muestra siempre el displayText, que será aleatorio durante la animación y el real al final. */}
      <span aria-hidden="true" className={className}>
        {displayText}
      </span>
    </motion.span>
  );
}
