import React, { useState, useEffect } from "react";
import { View, StyleSheet, Dimensions, Text, TouchableOpacity } from "react-native";
import { Accelerometer } from "expo-sensors";

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

const BALL_SIZE = 30;
const BALL_RADIUS = BALL_SIZE / 2;
const SPEED = 3.0;

// Maze levels
const levels = [
  [
    { x: 50,  y: 200, width: 250, height: 20 },
    { x: 100, y: 350, width: 250, height: 20 },
    { x: 50,  y: 500, width: 250, height: 20 },
  ],
  [
    { x: 80,  y: 150, width: 220, height: 20 },
    { x: 40,  y: 300, width: 260, height: 20 },
    { x: 100, y: 450, width: 200, height: 20 },
    { x: 60,  y: 600, width: 250, height: 20 },
  ],
  [
    { x: 50,  y: 130, width: 250, height: 20 },
    { x: 100, y: 260, width: 200, height: 20 },
    { x: 30,  y: 390, width: 300, height: 20 },
    { x: 80,  y: 520, width: 230, height: 20 },
    { x: 40,  y: 650, width: 260, height: 20 },
  ],
  [
    { x: 30,  y: 120, width: 300, height: 20 },
    { x: 60,  y: 240, width: 260, height: 20 },
    { x: 20,  y: 360, width: 320, height: 20 },
    { x: 80,  y: 480, width: 240, height: 20 },
    { x: 40,  y: 600, width: 280, height: 20 },
    { x: 65,  y: 720, width: 230, height: 20 },
  ],
];

export default function App() {
  const [level, setLevel] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const [ball, setBall] = useState({
    x: SCREEN_W / 2,
    y: SCREEN_H - 80,
  });

  const maze = levels[level];

  const finish = { x: SCREEN_W / 2 - 25, y: 40, size: 50 };

  useEffect(() => {
    Accelerometer.setUpdateInterval(16);

    if (gameOver) return; // stop movement after final win

    const sub = Accelerometer.addListener(({ x, y }) => {
      moveBall(-x * SPEED, y * SPEED);
    });

    return () => sub.remove();
  }, [ball, level, gameOver]);

  const moveBall = (dx, dy) => {
    if (gameOver) return;

    let newX = ball.x + dx;
    let newY = ball.y + dy;

    // LIMITS
    if (newX < BALL_RADIUS) newX = BALL_RADIUS;
    if (newX > SCREEN_W - BALL_RADIUS) newX = SCREEN_W - BALL_RADIUS;

    if (newY < BALL_RADIUS) newY = BALL_RADIUS;
    if (newY > SCREEN_H - BALL_RADIUS) newY = SCREEN_H - BALL_RADIUS;

    // COLLISION WITH WALLS
    maze.forEach(ob => {
      const withinX = newX + BALL_RADIUS > ob.x && newX - BALL_RADIUS < ob.x + ob.width;
      const withinY = newY + BALL_RADIUS > ob.y && newY - BALL_RADIUS < ob.y + ob.height;

      if (withinX && withinY) {
        const fromLeft   = Math.abs((newX + BALL_RADIUS) - ob.x) < 10;
        const fromRight  = Math.abs((newX - BALL_RADIUS) - (ob.x + ob.width)) < 10;
        const fromTop    = Math.abs((newY + BALL_RADIUS) - ob.y) < 10;
        const fromBottom = Math.abs((newY - BALL_RADIUS) - (ob.y + ob.height)) < 10;

        if (fromLeft) newX = ob.x - BALL_RADIUS;
        else if (fromRight) newX = ob.x + ob.width + BALL_RADIUS;

        if (fromTop) newY = ob.y - BALL_RADIUS;
        else if (fromBottom) newY = ob.y + ob.height + BALL_RADIUS;
      }
    });

    setBall({ x: newX, y: newY });

    // LEVEL COMPLETE CHECK
    if (
      Math.abs(newX - (finish.x + finish.size / 2)) < 30 &&
      Math.abs(newY - (finish.y + finish.size / 2)) < 30
    ) {
      if (level < levels.length - 1) {
        // Next level
        setLevel(level + 1);
        setBall({ x: SCREEN_W / 2, y: SCREEN_H - 80 });
      } else {
        // ALL LEVELS FINISHED 🎉
        setGameOver(true);
      }
    }
  };

  if (gameOver) {
    return (
      <TouchableOpacity
        style={styles.gameOverScreen}
        onPress={() => {
          setLevel(0);
          setBall({ x: SCREEN_W / 2, y: SCREEN_H - 80 });
          setGameOver(false);
        }}
      >
        <Text style={styles.gameOverText}>🎉 Congratulations! 🎉</Text>
        <Text style={styles.subText}>You finished all 4 levels!</Text>
        <Text style={styles.restartText}>Tap to restart</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      {/* Walls */}
      {maze.map((bar, idx) => (
        <View
          key={idx}
          style={{
            position: "absolute",
            backgroundColor: "#444",
            left: bar.x,
            top: bar.y,
            width: bar.width,
            height: bar.height,
          }}
        />
      ))}

      {/* Finish */}
      <View
        style={{
          position: "absolute",
          backgroundColor: "green",
          left: finish.x,
          top: finish.y,
          width: finish.size,
          height: finish.size,
          borderRadius: 10,
        }}
      />

      {/* Ball */}
      <View
        style={{
          position: "absolute",
          left: ball.x - BALL_RADIUS,
          top: ball.y - BALL_RADIUS,
          width: BALL_SIZE,
          height: BALL_SIZE,
          backgroundColor: "blue",
          borderRadius: BALL_RADIUS,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eee",
  },
  gameOverScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#222",
  },
  gameOverText: {
    fontSize: 32,
    color: "white",
    marginBottom: 15,
  },
  subText: {
    fontSize: 22,
    color: "lightgray",
    marginBottom: 30,
  },
  restartText: {
    fontSize: 18,
    color: "yellow",
  },
});




