/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import Animated, {useSharedValue, useAnimatedStyle, withTiming, Easing} from 'react-native-reanimated';
type TetrisShape = 'I' | 'O' | 'L' | 'T';

type TetrisBlockProps = {
  shape: TetrisShape;
  color: string;
  left: number;
  toY: number;
  delay: number;
  replayKey: number;
};

function TetrisBlock({shape, color, left, toY, delay, replayKey}: TetrisBlockProps) {
  const offset = useSharedValue(-400); // Start well above the container
  const style = useAnimatedStyle(() => ({
    position: 'absolute',
    left,
    bottom: toY, // Stack position from bottom
    transform: [{translateY: offset.value}],
  }));

  React.useEffect(() => {
    // Reset position for replay
    offset.value = -400;
    const timer = setTimeout(() => {
      offset.value = withTiming(0, { // Fall to final stacked position
        duration: 1200,
        easing: Easing.bezier(0.25, 0.46, 0.45, 0.94), // Smooth landing without bounce
      });
    }, delay);
    return () => clearTimeout(timer);
  }, [delay, toY, replayKey, offset]);

  // Render different shapes
  const blockSize = 20;
  let squares = [];
  switch (shape) {
    case 'I':
      squares = [0, 1, 2, 3].map(i => (
        <View key={i} style={{width: blockSize, height: blockSize, backgroundColor: color, margin: 1}} />
      ));
      return (
        <Animated.View style={[styles.tetrisGroup, style]}>
          <View style={{flexDirection: 'row'}}>{squares}</View>
        </Animated.View>
      );
    case 'O':
      squares = [0, 1, 2, 3].map(i => (
        <View key={i} style={{width: blockSize, height: blockSize, backgroundColor: color, margin: 1}} />
      ));
      return (
        <Animated.View style={[styles.tetrisGroup, style]}>
          <View style={{flexDirection: 'row'}}>{squares.slice(0,2)}</View>
          <View style={{flexDirection: 'row'}}>{squares.slice(2,4)}</View>
        </Animated.View>
      );
    case 'L':
      return (
        <Animated.View style={[styles.tetrisGroup, style]}>
          <View style={{flexDirection: 'row'}}>
            <View style={{width: blockSize, height: blockSize, backgroundColor: color, margin: 1}} />
            <View style={{width: blockSize, height: blockSize, backgroundColor: color, margin: 1}} />
          </View>
          <View style={{flexDirection: 'row'}}>
            <View style={{width: blockSize, height: blockSize, backgroundColor: color, margin: 1}} />
            <View style={{width: blockSize, height: blockSize, backgroundColor: 'transparent', margin: 1}} />
          </View>
        </Animated.View>
      );
    case 'T':
      return (
        <Animated.View style={[styles.tetrisGroup, style]}>
          <View style={{flexDirection: 'row'}}>
            <View style={{width: blockSize, height: blockSize, backgroundColor: color, margin: 1}} />
            <View style={{width: blockSize, height: blockSize, backgroundColor: color, margin: 1}} />
            <View style={{width: blockSize, height: blockSize, backgroundColor: color, margin: 1}} />
          </View>
          <View style={{flexDirection: 'row', justifyContent: 'center'}}>
            <View style={{width: blockSize, height: blockSize, backgroundColor: color, margin: 1}} />
          </View>
        </Animated.View>
      );
    default:
      return null;
  }
}
import type {PropsWithChildren} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';

import {
  Colors,
  DebugInstructions,
  Header,
  LearnMoreLinks,
  ReloadInstructions,
} from 'react-native/Libraries/NewAppScreen';

type SectionProps = PropsWithChildren<{
  title: string;
}>;

function Section({children, title}: SectionProps): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  return (
    <View style={styles.sectionContainer}>
      <Text
        style={[
          styles.sectionTitle,
          {
            color: isDarkMode ? Colors.white : Colors.black,
          },
        ]}>
        {title}
      </Text>
      <Text
        style={[
          styles.sectionDescription,
          {
            color: isDarkMode ? Colors.light : Colors.dark,
          },
        ]}>
        {children}
      </Text>
    </View>
  );
}

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';
  const backgroundStyle = {
    backgroundColor: isDarkMode ? Colors.darker : Colors.lighter,
  };

  // Reanimated integration: bouncing animated box
  // Tetris-like animation: blocks fall and stack
  const blockSize = 20; // Size of individual squares
  const colors = ['#39f', '#f93', '#3f9', '#f39', '#fc3'];
  const shapes: TetrisShape[] = ['I', 'O', 'L', 'T', 'O']; // Reduced to 5 blocks
  // Calculate container width so all blocks fit on screen
  const containerPadding = 10;
  const blockWidth = blockSize * 3; // Reduced spacing
  const containerWidth = Math.min(350, containerPadding * 2 + shapes.length * (blockWidth + 2));
  
  // Calculate actual heights for each shape to stack tightly
  const getShapeHeight = (shape: TetrisShape) => {
    switch (shape) {
      case 'I': return blockSize + 2; // Single row
      case 'O': return blockSize * 2 + 4; // Two rows
      case 'L': return blockSize * 2 + 4; // Two rows
      case 'T': return blockSize * 2 + 4; // Two rows
      default: return blockSize + 2;
    }
  };
  
  // Calculate cumulative heights for tight stacking
  const stackPositions = shapes.reduce((acc, shape, i) => {
    if (i === 0) {
      acc.push(0);
    } else {
      const prevHeight = getShapeHeight(shapes[i - 1]);
      acc.push(acc[i - 1] + prevHeight);
    }
    return acc;
  }, [] as number[]);

  // Animation replay logic
  const [replayKey, setReplayKey] = React.useState(0);
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setReplayKey(k => k + 1);
    }, shapes.length * 600 + 1200);
    return () => clearTimeout(timer);
  }, [replayKey, shapes.length]);

  return (
    <SafeAreaView style={backgroundStyle}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={backgroundStyle.backgroundColor}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={backgroundStyle}>
        <Header />
        <View
          style={{
            backgroundColor: isDarkMode ? Colors.black : Colors.white,
          }}>
          <Section title="Step One">
            Edit <Text style={styles.highlight}>App.tsx</Text> to change this
            screen and then come back to see your edits.
          </Section>
          {/* Simple animated box using Reanimated */}
          <Section title="Tetris Animation Demo">
            <View
              style={{
                height: Math.max(300, stackPositions[stackPositions.length - 1] + getShapeHeight(shapes[shapes.length - 1]) + 100),
                width: containerWidth,
                position: 'relative',
                alignSelf: 'center',
                backgroundColor: '#eee',
                borderRadius: 12,
                overflow: 'hidden',
              }}>
              {shapes.map((shape, i) => (
                <TetrisBlock
                  key={replayKey + '-' + i}
                  shape={shape}
                  color={colors[i % colors.length]}
                  left={containerWidth / 2 - blockSize * 2} // Center all blocks in the same column
                  toY={stackPositions[i]} // Use calculated stack position for tight stacking
                  delay={i * 600}
                  replayKey={replayKey}
                />
              ))}
            </View>
            <Text>Different Tetris blocks fall and stack. Animation replays in a loop.</Text>
          </Section>
          <Section title="See Your Changes">
            <ReloadInstructions />
          </Section>
          <Section title="Debug">
            <DebugInstructions />
          </Section>
          <Section title="Learn More">
            Read the docs to discover what to do next:
          </Section>
          <LearnMoreLinks />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  sectionContainer: {
    marginTop: 32,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '600',
  },
  sectionDescription: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: '400',
  },
  highlight: {
    fontWeight: '700',
  },
  animatedBox: {
    width: 100,
    height: 100,
    backgroundColor: 'tomato',
    marginVertical: 16,
    borderRadius: 16,
  },
  tetrisBlock: {
    width: 50,
    height: 60,
    borderRadius: 8,
    position: 'absolute',
  },
  tetrisGroup: {
    position: 'absolute',
  },
});

export default App;
