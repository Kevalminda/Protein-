
# 137g Protein Architect - Walkthrough

## MISSION
Build a high-performance web application for Indian vegetarians at **Acropolis Institute (AITR)** to track a strict **137g daily protein target**.

## CORE FEATURES
- **Vision AI**: Analyzes photos of Indian vegetarian meals (Paneer, Dal, Soya, Chana).
- **Precision Portions**: Quantifies protein based on specific Indian metrics (1 katori, standard gram units).
- **Target Tracking**: Dynamic 137g countdown with goal-oriented UX.
- **Local Persistence**: Saves daily progress automatically in the browser.

## SETUP & EXECUTION
This application is built using React, TypeScript, and Tailwind CSS.

### To Run Locally:
1. Ensure you have Node.js installed.
2. Install dependencies:
   ```bash
   npm install @google/genai react react-dom lucide-react
   ```
3. Environment Setup:
   The app requires `process.env.API_KEY` to be configured for the Gemini API.
4. Start the development server:
   ```bash
   npm run dev
   ```

## TEST SCENARIO
1. **Scenario**: User uploads an image of "Paneer Tikka and Yellow Dal".
2. **Analysis Process**:
   - Gemini identifies `Paneer Tikka (approx 200g)` and `Dal Tadka (1 katori)`.
   - Calculations:
     - Paneer: ~36g protein
     - Dal: ~7g protein
   - Total Meal Protein: 43g
3. **Architect Update**:
   - Progress bar updates to 31% (43/137).
   - Remaining Target: 94g protein.
   - Result is added to the "Daily Log" with a markdown-style nutrition table.

## FOOTER
Powered by Gemini 3 Flash | Team Null Byte | Antigravity Deployment
