import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Image, Alert } from 'react-native';

interface PuzzlePiece {
  id: number;
  correctPosition: number;
}

interface ImagePuzzleProps {
  visible: boolean;
  imageUri: string;
  imageName: string;
  onClose: () => void;
}

export default function ImagePuzzle({ visible, imageUri, imageName, onClose }: ImagePuzzleProps) {
  const [tiles, setTiles] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (visible) {
      initializePuzzle();
    }
  }, [visible]);

  const initializePuzzle = () => {
    const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setTiles(arr);
    setMoves(0);
    setIsComplete(false);
  };

  const handleTilePress = (index: number) => {
    const emptyIndex = tiles.indexOf(8);
    const clickedValue = tiles[index];
    
    if (isAdjacent(index, emptyIndex)) {
      const newTiles = [...tiles];
      newTiles[emptyIndex] = clickedValue;
      newTiles[index] = 8;
      
      setTiles(newTiles);
      setMoves(moves + 1);
      
      const solved = newTiles.every((val, idx) => val === idx);
      if (solved) {
        setIsComplete(true);
        Alert.alert('🎉 Congratulations!', `Puzzle completed in ${moves + 1} moves!`);
      }
    }
  };

  const isAdjacent = (index1: number, index2: number) => {
    const row1 = Math.floor(index1 / 3);
    const col1 = index1 % 3;
    const row2 = Math.floor(index2 / 3);
    const col2 = index2 % 3;
    
    return (Math.abs(row1 - row2) === 1 && col1 === col2) || 
           (Math.abs(col1 - col2) === 1 && row1 === row2);
  };

  const renderTile = (tileValue: number, index: number) => {
    if (tileValue === 8) {
      return <View key={index} style={styles.emptyTile} />;
    }

    const row = Math.floor(tileValue / 3);
    const col = tileValue % 3;

    return (
      <TouchableOpacity
        key={index}
        style={styles.tile}
        onPress={() => handleTilePress(index)}
        activeOpacity={0.7}
      >
        <Image
          source={{ uri: imageUri }}
          style={[
            styles.tileImage,
            {
              left: -col * 80,
              top: -row * 80,
            }
          ]}
        />
        <View style={styles.tileNumber}>
          <Text style={styles.numberText}>{tileValue + 1}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalBackground}>
        <View style={styles.puzzleContainer}>
          <Text style={styles.puzzleTitle}>🧩 {imageName} Puzzle</Text>
          
          <View style={styles.statsContainer}>
            <Text style={styles.movesText}>Moves: {moves}</Text>
            {isComplete && <Text style={styles.completeText}>✅ Complete!</Text>}
          </View>

          <View style={styles.puzzleGrid}>
            {tiles.map((tile, index) => renderTile(tile, index))}
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.shuffleButton} onPress={initializePuzzle}>
              <Text style={styles.buttonText}>🔄 Shuffle</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.buttonText}>❌ Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  puzzleContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    width: '90%',
    maxWidth: 350,
  },
  puzzleTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  movesText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
  },
  completeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  puzzleGrid: {
    width: 246,
    height: 246,
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 3,
    borderColor: '#333',
    marginBottom: 20,
  },
  tile: {
    width: 80,
    height: 80,
    borderWidth: 1,
    borderColor: '#666',
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  emptyTile: {
    width: 80,
    height: 80,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#666',
  },
  tileImage: {
    width: 240,
    height: 240,
    position: 'absolute',
  },
  tileNumber: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 10,
    width: 22,
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 15,
  },
  shuffleButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  closeButton: {
    backgroundColor: '#666',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});