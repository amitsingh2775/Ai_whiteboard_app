// path: src/styles/styles.ts

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  canvas: {
    flex: 1,
  },
  colorPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    padding: 10,
    backgroundColor: '#1f2937',
  },
  swatch: {
    borderColor: '#ffffff',
    margin: 5,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  latexText: {
    position: 'absolute',
    color: '#ffffff',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize:25
  },
  // --- YEH NAYI STYLE DEFINITION JODEIN ---
  loadingOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)', // Semi-transparent kala background
    zIndex: 10, // Sunishchit karein ki yeh sabse upar dikhe
  },
});

export default styles;
