/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

// --- START OF STYLES ---
const GlobalStyles = `
  :root {
    --primary-bg: #ffffff;
    --secondary-bg: #f8f9fa;
    --border-color: #dee2e6;
    --text-color: #212529;
    --heading-color: #003366;
    --accent-color: #0056b3;
    --accent-hover: #004494;
    --font-body: 'Lora', serif;
    --font-heading: 'Montserrat', sans-serif;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: var(--font-body);
    background-color: var(--secondary-bg);
    color: var(--text-color);
    line-height: 1.7;
  }

  #root {
    display: flex;
    min-height: 100vh;
  }

  .sidebar {
    width: 280px;
    background-color: var(--primary-bg);
    border-right: 1px solid var(--border-color);
    padding: 1.5rem 0;
    position: fixed;
    top: 0;
    left: 0;
    height: 100%;
    overflow-y: auto;
    transition: transform 0.3s ease-in-out;
  }
  
  .sidebar-header {
    padding: 0 1.5rem 1rem;
    border-bottom: 1px solid var(--border-color);
  }

  .sidebar-title {
    font-family: var(--font-heading);
    color: var(--heading-color);
    font-size: 1.5rem;
  }
  
  .sidebar-subtitle {
    font-size: 0.9rem;
    color: #6c757d;
  }

  .sidebar-nav {
    list-style: none;
  }

  .nav-category {
    font-family: var(--font-heading);
    color: var(--accent-color);
    font-size: 0.9rem;
    font-weight: 700;
    padding: 1.5rem 1.5rem 0.5rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .nav-item {
    display: block;
    padding: 0.75rem 1.5rem;
    color: var(--text-color);
    text-decoration: none;
    font-size: 0.95rem;
    border-left: 3px solid transparent;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .nav-item:hover {
    background-color: var(--secondary-bg);
    border-left-color: #a7c5e4;
  }
  
  .nav-item.active {
    background-color: #e7f1ff;
    color: var(--accent-color);
    font-weight: 600;
    border-left-color: var(--accent-color);
  }

  .main-content {
    flex-grow: 1;
    margin-left: 280px;
    padding: 2rem 3rem;
  }

  .content-header {
    font-family: var(--font-heading);
    color: var(--heading-color);
    font-size: 2.5rem;
    margin-bottom: 2rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--border-color);
  }
  
  h2, h3, h4 {
    font-family: var(--font-heading);
    color: var(--heading-color);
    margin-top: 2rem;
    margin-bottom: 1rem;
  }

  h2 { font-size: 1.8rem; }
  h3 { font-size: 1.4rem; }
  h4 { font-size: 1.2rem; }
  
  p, li {
    margin-bottom: 1rem;
  }

  ul, ol {
    padding-left: 1.5rem;
  }

  strong {
    color: var(--heading-color);
  }

  .passage, .example-box {
    background-color: var(--primary-bg);
    border: 1px solid var(--border-color);
    border-left: 4px solid var(--accent-color);
    padding: 1.5rem;
    border-radius: 4px;
    margin: 2rem 0;
  }
  
  .table-container {
    margin: 2rem 0;
    border: 1px solid var(--border-color);
    border-radius: 4px;
    overflow-x: auto;
  }
  
  .table-container h4 {
    background-color: #e7f1ff;
    padding: 0.75rem 1rem;
    margin: 0;
    font-size: 1.1rem;
    color: var(--heading-color);
  }
  
  .table-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  }
  
  .table-grid div {
    padding: 0.75rem 1rem;
    border-bottom: 1px solid var(--border-color);
    border-right: 1px solid var(--border-color);
  }

  .word-formation-table {
    width: 100%;
    border-collapse: collapse;
  }
  
  .word-formation-table th, .word-formation-table td {
    border: 1px solid var(--border-color);
    padding: 0.75rem;
    text-align: left;
  }
  
  .word-formation-table thead {
    background-color: #e7f1ff;
    color: var(--heading-color);
    font-family: var(--font-heading);
  }

  .word-formation-table tbody tr:nth-child(even) {
    background-color: var(--secondary-bg);
  }
    
  .translatable {
    border-bottom: 2px dotted #007bff;
    cursor: help;
    position: relative;
  }

  .tooltip {
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    background-color: #333;
    color: white;
    padding: 5px 10px;
    border-radius: 4px;
    font-size: 0.9rem;
    white-space: nowrap;
    z-index: 10;
    margin-bottom: 5px;
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.2s;
    font-family: sans-serif;
  }

  .tooltip.visible {
    opacity: 1;
    visibility: visible;
  }

  .exercise-toggle {
    margin: 1.5rem 0;
  }

  .toggle-button {
    background-color: var(--accent-color);
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    cursor: pointer;
    font-family: var(--font-heading);
    transition: background-color 0.2s;
  }

  .toggle-button:hover {
    background-color: var(--accent-hover);
  }

  .solution {
    background-color: #f0f7ff;
    border: 1px solid #cce0ff;
    padding: 1rem;
    margin-top: 1rem;
    border-radius: 4px;
  }

  .quiz-container {
    background: var(--primary-bg);
    padding: 2rem;
    border-radius: 8px;
    border: 1px solid var(--border-color);
    margin-top: 2rem;
  }

  .quiz-option {
    display: block;
    margin: 0.5rem 0;
    padding: 0.75rem;
    background: var(--secondary-bg);
    border: 1px solid var(--border-color);
    border-radius: 4px;
    cursor: pointer;
    width: 100%;
    text-align: left;
    font-family: var(--font-body);
    font-size: 1rem;
    color: var(--text-color);
  }

  .quiz-option:hover:not(:disabled) {
    background: #e9ecef;
  }
  
  .quiz-option.selected {
    border-color: var(--accent-color);
    background-color: #e7f1ff;
  }
  
  .quiz-option.correct {
    background-color: #d4edda;
    border: 1px solid #c3e6cb;
    color: var(--text-color);
  }
  
  .quiz-option.incorrect {
    background-color: #f8d7da;
    border: 1px solid #f5c6cb;
    color: var(--text-color);
  }


  .quiz-result {
    margin-top: 1.5rem;
    padding: 1rem;
    border-radius: 4px;
  }
  .quiz-result.correct {
    background-color: #d4edda;
    border-color: #c3e6cb;
    color: var(--text-color);
  }
  .quiz-result.incorrect {
    background-color: #f8d7da;
    border-color: #f5c6cb;
    color: var(--text-color);
  }

  .quiz-button {
    margin-top: 1rem;
    padding: 0.75rem 1.5rem;
  }
  
  .quiz-option:disabled {
    cursor: not-allowed;
  }

  .menu-toggle {
    display: none;
    position: fixed;
    top: 15px;
    left: 15px;
    z-index: 1001;
    background: var(--heading-color);
    color: white;
    border: none;
    padding: 0.5rem;
    font-size: 1.5rem;
    border-radius: 4px;
    cursor: pointer;
  }
  
  .word-entry {
    background-color: var(--primary-bg);
    border: 1px solid var(--border-color);
    border-radius: 4px;
    padding: 1.5rem;
    margin-bottom: 1.5rem;
  }

  .word-entry h3 {
    margin-top: 0;
    color: var(--accent-color);
  }

  .word-entry p {
    margin-bottom: 0.5rem;
  }
  
  .word-entry ul {
    margin-top: 0.5rem;
  }


  @media (max-width: 992px) {
    .sidebar {
      transform: translateX(-100%);
      z-index: 1000;
    }
    .sidebar.open {
      transform: translateX(0);
      box-shadow: 2px 0 10px rgba(0,0,0,0.1);
    }
    .main-content {
      margin-left: 0;
      padding: 2rem 1.5rem;
    }
    .menu-toggle {
      display: block;
    }
    .content-header {
      margin-top: 3rem;
      font-size: 2rem;
    }
  }

  @media (max-width: 576px) {
    .main-content {
      padding: 1.5rem 1rem;
    }
    .content-header {
      font-size: 1.8rem;
    }
  }

`;

// --- END OF STYLES ---

// --- GEMINI API SETUP ---
const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  console.error("API_KEY environment variable not set.");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });
const translationCache = new Map();

async function getBengaliTranslation(word: string): Promise<string> {
  const cacheKey = `word_${word}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey) as string;
  }
  try {
    const prompt = `Translate the English word "${word}" into Bengali. Provide only the Bengali word.`;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    const translation = response.text.trim();
    if (translation) {
      translationCache.set(cacheKey, translation);
    }
    return translation;
  } catch (error) {
    console.error("Translation API error:", error);
    return "Error";
  }
}

async function getBatchBengaliExplanations(wordData: { word: string, definition: string }[]): Promise<Record<string, string>> {
    const cacheKey = `batch_exp_${wordData.map(item => item.word).join('_')}`;
    if (translationCache.has(cacheKey)) {
        return translationCache.get(cacheKey);
    }

    try {
        const itemsToTranslate = wordData.map(item => ({
            word: item.word,
            definition: item.definition
        }));

        const prompt = `Translate the English definitions into concise Bengali explanations for the following list of English words. Return the response as a single, valid JSON object where each key is the English word and the value is its Bengali explanation. Do not include any other text, comments, or markdown formatting like \`\`\`json. The list is: ${JSON.stringify(itemsToTranslate)}`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
            }
        });
        
        const translations = JSON.parse(response.text);
        translationCache.set(cacheKey, translations);
        return translations;
    } catch (error) {
        console.error("Batch Explanation Translation API error:", error);
        const errorResult: Record<string, string> = {};
        wordData.forEach(item => {
            errorResult[item.word] = "অনুবাদ পেতে ব্যর্থ হয়েছে৷";
        });
        return errorResult;
    }
}


// --- HELPER & REUSABLE COMPONENTS ---

const Translatable = ({ children }: { children: string }) => {
  const [translation, setTranslation] = useState('Loading...');
  const [isVisible, setIsVisible] = useState(false);
  const word = children;

  const handleMouseEnter = async () => {
    setIsVisible(true);
    if (translation === 'Loading...') {
      const result = await getBengaliTranslation(word);
      setTranslation(result || 'Not found');
    }
  };

  const handleMouseLeave = () => {
    setIsVisible(false);
  };

  return (
    <span 
      className="translatable" 
      onMouseEnter={handleMouseEnter} 
      onMouseLeave={handleMouseLeave}
    >
      {word}
      <span className={`tooltip ${isVisible ? 'visible' : ''}`}>
        {translation}
      </span>
    </span>
  );
};


const Exercise = ({ children, solution }: {children: React.ReactNode, solution: React.ReactNode}) => {
  const [showSolution, setShowSolution] = useState(false);
  return (
    <div className="exercise-toggle">
      {children}
      <button className="toggle-button" onClick={() => setShowSolution(!showSolution)}>
        {showSolution ? 'Hide Solution' : 'Show Solution'}
      </button>
      {showSolution && <div className="solution">{solution}</div>}
    </div>
  );
};

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

const Quiz = ({ questions }: { questions: QuizQuestion[]}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];

  const handleAnswerSelect = (index: number) => {
    if (!isSubmitted) {
      setSelectedAnswer(index);
    }
  };

  const handleSubmit = () => {
    if (selectedAnswer === null) return;
    setIsSubmitted(true);
    if (selectedAnswer === currentQuestion.correctAnswer) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setIsSubmitted(false);
    } else {
      setShowResults(true);
    }
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setIsSubmitted(false);
    setScore(0);
    setShowResults(false);
  };

  if (showResults) {
    return (
      <div className="quiz-container">
        <h3>Quiz Complete!</h3>
        <p>Your final score is: <strong>{score} out of {questions.length}</strong></p>
        <button onClick={handleRestart} className="toggle-button quiz-button">Restart Quiz</button>
      </div>
    );
  }

  return (
    <div className="quiz-container">
      <h3>Test Your Knowledge</h3>
      <h4>Question {currentQuestionIndex + 1}/{questions.length}</h4>
      <p>{currentQuestion.question}</p>
      <div>
        {currentQuestion.options.map((option, index) => {
          let className = "quiz-option";
          if (isSubmitted) {
            if (index === currentQuestion.correctAnswer) {
              className += " correct";
            } else if (index === selectedAnswer) {
              className += " incorrect";
            }
          } else if (index === selectedAnswer) {
            className += " selected";
          }
          return (
             <button key={index} onClick={() => handleAnswerSelect(index)} className={className} disabled={isSubmitted}>
              {option}
            </button>
          )
        })}
      </div>
      {isSubmitted ? (
        <>
          <div className={`quiz-result ${selectedAnswer === currentQuestion.correctAnswer ? 'correct' : 'incorrect'}`}>
            {selectedAnswer === currentQuestion.correctAnswer ? 'Correct!' : 'Incorrect.'} {currentQuestion.explanation}
          </div>
          <button onClick={handleNext} className="toggle-button quiz-button">
            {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
          </button>
        </>
      ) : (
        <button onClick={handleSubmit} disabled={selectedAnswer === null} className="toggle-button quiz-button">Submit Answer</button>
      )}
    </div>
  );
};

const TransitionalWordsTable = ({ title, words }: { title: string, words: string[] }) => (
    <div className="table-container">
        <h4>{title}</h4>
        <div className="table-grid">
            {words.map((word, index) => <div key={index}>{word}</div>)}
        </div>
    </div>
);


// --- START OF CHAPTERS DATA ---

const readingPassage1Quiz: QuizQuestion[] = [
  { question: "What is a synonym for 'laymen'?", options: ["experts", "commoners", "professionals", "specialists"], correctAnswer: 1, explanation: "'Laymen' refers to people without professional or specialized knowledge in a particular subject." },
  { question: "What is an antonym for 'endure'?", options: ["bear", "suffer", "tolerate", "succumb"], correctAnswer: 3, explanation: "To endure means to withstand hardship. To succumb means to fail to resist pressure or a negative force." },
  { question: "How do desert plants like specialist annuals survive?", options: ["They store water in their leaves.", "They have very long roots.", "They have extremely short life cycles triggered by rain.", "They are resistant to heat."], correctAnswer: 2, explanation: "The passage states they 'overcome seasonal temperature changes with their extremely short, active life cycles' and grow very quickly after rain." }
];

const readingPassage2Quiz: QuizQuestion[] = [
  { question: "What does the word 'crusade' mean in the context of the passage?", options: ["A holy war", "A vigorous campaign", "A long journey", "A period of struggle"], correctAnswer: 1, explanation: "The National Literacy Crusade (NLC) was a vigorous campaign for social change, specifically to increase literacy." },
  { question: "What was the direct effect of the NLC on infant mortality?", options: ["It had no effect.", "It slightly increased the rate.", "It significantly decreased the rate for newly literate mothers.", "It only affected mothers already educated in primary school."], correctAnswer: 2, explanation: "The passage states that for women who learned to read through the campaign, the infant mortality rate dropped by an impressive 21 points." }
];

const readingPassage3Quiz: QuizQuestion[] = [
    { question: "What does the word 'conjunction' mean in the first paragraph?", options: ["Separation", "Combination", "Opposition", "Regularity"], correctAnswer: 1, explanation: "'In conjunction with' means 'together with' or 'in combination with'."},
    { question: "According to the passage, what primarily 'determines' which living things can thrive in an ecosystem?", options: ["The number of predators", "The variety of plants", "The conditions created by non-living things", "The age of the ecosystem"], correctAnswer: 2, explanation: "The text says, 'These conditions [created by non-living things] determine what kinds of living things will be able to thrive there.'"}
];

const readingPassage4Quiz: QuizQuestion[] = [
    { question: "What is the meaning of the word 'eschew' used in the passage?", options: ["To take great interest in", "To notice something important", "To deliberately avoid using", "To take care of"], correctAnswer: 2, explanation: "'Eschew' means to deliberately avoid or abstain from something."},
    { question: "What does the passage identify as a major symptom of Facebook Addiction Disorder (F.A.D)?", options: ["Posting many photos", "Joining many groups", "Withdrawing from normal activities to check Facebook constantly", "Sending friend requests to strangers"], correctAnswer: 2, explanation: "The passage states that a person with F.A.D 'withdraws himself from normal activities like hanging out with friends... and eschews the rest of the world.'"}
];

const readingPassage5Quiz: QuizQuestion[] = [
    { question: "According to Vygotsky's theory, where does learning first take place?", options: ["At an individual level", "At the social level through interactions", "Through rote learning", "Only with a teacher's support"], correctAnswer: 1, explanation: "The passage states, 'According to this concept, learning takes place first at the social level through interactions with others.'"},
    { question: "What is a key benefit of peer support in a classroom?", options: ["It encourages rote learning", "It helps students rely less on teachers", "It develops deeper understanding and avoids rote learning", "It is only useful for setting academic goals"], correctAnswer: 2, explanation: "The text mentions several benefits, including that students 'develop the ability for deeper understanding and, most importantly, they don't rely on rote learning.'"}
];

const readingPassage6Quiz: QuizQuestion[] = [
    { question: "What is the primary reason mentioned for people disliking fast food?", options: ["It is too expensive.", "The atmosphere is too formal.", "It has low nutritional value.", "It is not available worldwide."], correctAnswer: 2, explanation: "The text states, 'The main reason is its low nutritional value.'"},
    { question: "How are fast-food restaurants changing to become more healthful?", options: ["By lowering their prices.", "By opening in more locations.", "By adding salad bars and healthier options like grilled chicken.", "By using more chemical substances."], correctAnswer: 2, explanation: "The passage says, 'many fast-food restaurants now have salad bars and put vegetable items on their menus... customers can get... grilled chicken instead of fried.'"}
];

const readingPassage7Quiz: QuizQuestion[] = [
    { question: "What does the word 'magnify' mean in the context of Galileo's telescope?", options: ["Lessen", "Reduce", "Expand", "Conceal"], correctAnswer: 2, explanation: "'Magnify' means to make something appear larger than it is, which is what a telescope does."},
    { question: "What was Galileo's first major space observation with his telescope?", options: ["That the Earth revolves around the Sun.", "That the moon was perfectly smooth.", "That there were other planets.", "That the moon was covered in bumps and craters."], correctAnswer: 3, explanation: "The passage states, 'he made his first of many space observations: the moon was not smooth... The moon was covered in bumps and craters.'"}
];

const readingPassage8Quiz: QuizQuestion[] = [
    { question: "What does 'Commercialized' mean in the context of Mother's Day?", options: ["Fame-oriented", "Customized", "Personalized", "Money-oriented"], correctAnswer: 3, explanation: "The passage describes companies launching products and restaurants advertising heavily, indicating the holiday has become focused on commerce and spending money."},
    { question: "Who started the 'Mothers’ Friendship Day' after the U.S. Civil War?", options: ["Julia Ward Howe", "President Woodrow Wilson", "The ancient Greeks", "Ann Reeves Jarvis"], correctAnswer: 3, explanation: "The text says, 'In 1868, Ann Reeves Jarvis started a committee to help families get back together after the war. This committee tried to establish a “Mothers’ Friendship Day”... '"}
];

const readingPassage9Quiz: QuizQuestion[] = [
    { question: "What is the synonym for 'Rudimentary' as used in the passage?", options: ["Advanced", "Primary", "Faded", "Strong"], correctAnswer: 1, explanation: "'Rudimentary' means involving or limited to basic principles, so 'Primary' is the closest synonym."},
    { question: "What inspired William Kamkwamba to build a windmill?", options: ["His father told him to.", "He saw one in a dream.", "A science book he found in the library.", "An education official suggested it."], correctAnswer: 2, explanation: "The passage states, 'Another book he found there featured windmills on the cover and inspired him to try and build his own.'"}
];

const readingPassage10Quiz: QuizQuestion[] = [
    { question: "What does 'FOMO' stand for?", options: ["Fear of Moving On", "Fear of Missing Out", "Focus on My Own", "Forget about My Options"], correctAnswer: 1, explanation: "The text explicitly defines FOMO as 'fear of missing out'."},
    { question: "According to the passage, what is the 'optimum' number of hours of sleep for students?", options: ["Six", "Seven", "Eight", "Nine"], correctAnswer: 2, explanation: "The passage says, 'Most experts agree that the optimum number of hours is eight...'"}
];

const readingPassage11Quiz: QuizQuestion[] = [
    { question: "What does the word 'avers' mean in the first paragraph?", options: ["Questions", "Denies", "Asserts confidently", "Whispers"], correctAnswer: 2, explanation: "'Avers' means to state or assert to be the case."},
    { question: "What is a central ethical issue raised about genetic modification in the passage?", options: ["Whether it is natural or not.", "Whether it will create new species.", "The concept of just distribution and the gap between rich and poor.", "Whether it can be used on animals."], correctAnswer: 2, explanation: "The text states, 'A concern particularly in developing countries is the concept of just distribution... A technology’s ability to increase or decrease the gap between the rich and poor renders it an ethical issue.'"}
];

const readingPassage12Quiz: QuizQuestion[] = [
    { question: "What is an antonym for 'Damage'?", options: ["Curate", "Build", "Ravish", "Destroy"], correctAnswer: 1, explanation: "To damage is to harm something, while to build or curate is to improve or preserve it."},
    { question: "What is the main argument for switching to electronic textbooks?", options: ["They are more colorful.", "They save money and are better for the environment.", "They have more information than real textbooks.", "Top universities recommend them."], correctAnswer: 1, explanation: "The passage repeatedly mentions that e-textbooks 'reduce the cost' and save 'the environment by reducing waste and reducing the amount of paper used.'"}
];

const readingPassage13Quiz: QuizQuestion[] = [
    { question: "What does the word 'hindrances' mean?", options: ["Events", "Qualities", "Difficulties", "Achievements"], correctAnswer: 2, explanation: "A hindrance is a thing that provides resistance, delay, or obstruction to something or someone."},
    { question: "According to the passage, what are the most powerful and primitive forms of entertainment?", options: ["Movies and television", "Reading and writing", "Sports and games", "Music and dance"], correctAnswer: 3, explanation: "The text says, 'Earlier when man was an inhabitant of dense forests entertainment was in its primitive form of music and dance.'"}
];

const readingPassage14Quiz: QuizQuestion[] = [
    { question: "What does the word 'abolish' mean?", options: ["Nurture", "Cancel", "Disapprove", "Welcome"], correctAnswer: 1, explanation: "'Abolish' means to formally put an end to a system, practice, or institution."},
    { question: "What is the writer's suggestion for abolishing war?", options: ["Adopting a single ideology.", "Developing more powerful weapons.", "Persuading mankind to see international questions as matters for legal arbitration, not force.", "Waiting for world opinion to change naturally."], correctAnswer: 2, explanation: "The writer says we need to 'persuade mankind to look upon international questions... not as contests of force... but by arbitration in accordance with agreed principles of law.'"}
];

const readingPassage15Quiz: QuizQuestion[] = [
    { question: "What does 'latent' mean?", options: ["Lied", "Unfulfilled", "Tapped", "Covert"], correctAnswer: 3, explanation: "'Latent' means existing but not yet developed or manifest; hidden or concealed."},
    { question: "According to the passage, why is it difficult for people to be creative?", options: ["They are not born with talent.", "They are too busy with work.", "Their minds are 'congested' with ingrained habits and automatic responses.", "They lack the right tools."], correctAnswer: 2, explanation: "The passage explains that our 'ingrained habits are so strong that... automatic response takes over' and our minds are 'congested with habitual actions, preventing them from operating freely.'"}
];

const readingPassage16Quiz: QuizQuestion[] = [
    { question: "What is the antonym of 'aroma'?", options: ["Smell", "Fragrance", "Scent", "Stink"], correctAnswer: 3, explanation: "An aroma is a pleasant smell, while a stink is a strong, unpleasant one."},
    { question: "Why was the narrator initially upset about getting the Ilish?", options: ["She was a vegetarian.", "She disliked going to the fish market.", "The fish was too expensive.", "She was allergic to Ilish."], correctAnswer: 1, explanation: "She whimpers, 'I’m a girl, Amma. The few times I had been to fish-market, I ended in disaster.'"}
];

const paragraphWritingQuiz: QuizQuestion[] = [
    { question: "Which element ensures that a paragraph discusses only one main idea?", options: ["Coherence", "Unity", "Order", "Completeness"], correctAnswer: 1, explanation: "Unity is the principle that a paragraph should be centered on a single, controlling idea, expressed in the topic sentence." },
    { question: "Words like 'however', 'therefore', and 'in addition' are used to achieve which quality in a paragraph?", options: ["Unity", "Order", "Coherence", "Completeness"], correctAnswer: 2, explanation: "These are transition words, which create bridges between sentences and ideas to ensure the paragraph is coherent and easy to follow." },
    { question: "The arrangement of sentences in a logical sequence (e.g., chronological or by importance) refers to which element?", options: ["Coherence", "Completeness", "Unity", "Order"], correctAnswer: 3, explanation: "Order is the way supporting sentences are organized to build upon the topic sentence in a logical manner." }
];

const descriptiveParagraphQuiz: QuizQuestion[] = [
    { question: "When describing a place, what is the recommended technique to make the description vivid?", options: ["Only list the objects present.", "Focus on your personal opinions.", "Appeal to the five senses: touch, smell, sound, taste, and sight.", "Use as many adjectives as possible."], correctAnswer: 2, explanation: "Using sensory details helps the reader to experience the place, making the description more immersive and effective." },
    { question: "'The old house groaned under the weight of the wind' is an example of what kind of figurative language?", options: ["Simile", "Metaphor", "Personification", "Hyperbole"], correctAnswer: 2, explanation: "Personification gives human qualities (groaning) to an inanimate object (the house)." },
    { question: "What is the primary purpose of a descriptive paragraph?", options: ["To tell a story.", "To persuade the reader.", "To paint a picture in the reader's mind.", "To explain a process."], correctAnswer: 2, explanation: "Descriptive writing aims to create a vivid and detailed picture of a person, place, or object for the reader." }
];

const narrativeParagraphQuiz: QuizQuestion[] = [
    { question: "What is the primary purpose of a narrative paragraph?", options: ["To describe a scene in detail.", "To tell a story.", "To argue a point.", "To compare two things."], correctAnswer: 1, explanation: "A narrative paragraph tells a story, usually in chronological order, about an event or series of events." },
    { question: "In the sentence, 'While I was studying, the phone rang,' which tense is used for the action that was interrupted?", options: ["Simple Past", "Past Perfect", "Past Continuous", "Present Continuous"], correctAnswer: 2, explanation: "The Past Continuous ('was studying') is used to describe an ongoing action in the past that was interrupted by another action in the Simple Past ('rang')." },
    { question: "Which of the following is NOT a key component of a narrative?", options: ["A setting (where/when)", "Characters (who)", "A sequence of events", "A formal thesis statement"], correctAnswer: 3, explanation: "While a narrative has a point or theme, it doesn't typically start with a formal thesis statement like an argumentative essay. It focuses on telling a story." }
];

const causeEffectParagraphQuiz: QuizQuestion[] = [
    { question: "If a paragraph explains why a student failed an exam, what is its primary focus?", options: ["Focus on effects", "Focus on causes", "Focus on comparison", "Focus on narration"], correctAnswer: 1, explanation: "Explaining 'why' something happened means the paragraph is focused on the causes that led to that result." },
    { question: "Which of the following is a transition word used to signal an effect?", options: ["Because", "First", "Consequently", "For instance"], correctAnswer: 2, explanation: "'Consequently' directly indicates that a result or effect is about to be stated. 'Because' signals a cause." },
    { question: "What is the main goal of a cause-and-effect paragraph?", options: ["To paint a picture with words.", "To tell a personal story.", "To explain the relationship between an event and its results.", "To instruct the reader on how to do something."], correctAnswer: 2, explanation: "The purpose is to show the reader how one thing can lead to another, exploring the reasons for and/or the results of an action or event." }
];

const tenseQuiz: QuizQuestion[] = [
    { question: "Which sentence correctly uses the Present Continuous tense?", options: ["She is often playing tennis.", "She plays tennis right now.", "She is playing tennis right now.", "She does play tennis now."], correctAnswer: 2, explanation: "Present Continuous is for actions happening at the moment of speaking." },
    { question: "Choose the correct sentence in the Simple Past.", options: ["He was go to the store yesterday.", "He did went to the store yesterday.", "He went to the store yesterday.", "He has went to the store yesterday."], correctAnswer: 2, explanation: "Simple Past for a completed action at a specific time in the past uses the past form of the verb, which is 'went'." },
    { question: "Complete the sentence: By the time we arrived, the movie ______.", options: ["started", "had started", "was starting", "starts"], correctAnswer: 1, explanation: "Past Perfect ('had started') is used for an action that was completed before another past action ('arrived')." },
    { question: "Which tense is used to talk about a planned future event?", options: ["will + verb", "am/is/are + verb-ing", "am/is/are + going to + verb", "Simple Present"], correctAnswer: 2, explanation: "'Going to' is used for intentions and plans made before the moment of speaking." },
    { question: "Complete the sentence: This time next week, I ______ on a beach.", options: ["will lie", "am lying", "will be lying", "lie"], correctAnswer: 2, explanation: "Future Continuous ('will be lying') is used for an action that will be in progress at a specific time in the future." },
    { question: "Which sentence uses the Present Perfect tense correctly?", options: ["I have saw that movie last year.", "I saw that movie already.", "I have seen that movie.", "I did see that movie."], correctAnswer: 2, explanation: "Present Perfect ('have seen') is used for actions that happened at an unspecified time in the past or have relevance to the present. You don't use it with specific past time markers like 'last year'." },
    { question: "Complete the sentence: While I was reading, my brother ______ television.", options: ["watched", "had watched", "was watching", "watches"], correctAnswer: 2, explanation: "Past Continuous is used for two actions happening simultaneously in the past." },
    { question: "Complete the sentence: She ______ in this city for ten years.", options: ["has been living", "is living", "lives", "had lived"], correctAnswer: 0, explanation: "Present Perfect Continuous ('has been living') is used for an action that started in the past and is still continuing now." },
    { question: "Choose the correct sentence for a spontaneous decision.", options: ["I am going to close the window.", "I'll close the window.", "I close the window.", "I am closing the window."], correctAnswer: 1, explanation: "'Will' is used for spontaneous decisions made at the moment of speaking. For example, if you suddenly feel a cold draft." },
    { question: "Complete the sentence: By 2030, they ______ a cure for the disease.", options: ["will discover", "are discovering", "will be discovering", "will have discovered"], correctAnswer: 3, explanation: "Future Perfect ('will have discovered') is used for an action that will be completed before a specific time in the future." }
];

const subjectVerbAgreementQuiz: QuizQuestion[] = [
    { question: "Choose the correct verb: A bouquet of yellow roses ___ color and fragrance to the room.", options: ["lend", "lends"], correctAnswer: 1, explanation: "The subject is 'bouquet' (singular), not 'roses' (plural). Therefore, the singular verb 'lends' is correct." },
    { question: "Choose the correct verb: Neither the serving bowl nor the plates ___ on that shelf.", options: ["go", "goes"], correctAnswer: 0, explanation: "When subjects are joined by 'neither/nor', the verb agrees with the subject closest to it. 'Plates' is plural, so 'go' is correct." },
    { question: "Choose the correct verb: The politician, along with the newsmen, ___ expected shortly.", options: ["is", "are"], correctAnswer: 0, explanation: "Phrases like 'along with', 'as well as', etc., are not part of the subject. The subject is 'politician' (singular), so the verb is 'is'." },
    { question: "Choose the correct verb: A lot of the pie ___ disappeared.", options: ["has", "have"], correctAnswer: 0, explanation: "With words indicating portions (like 'a lot'), the verb agrees with the object of the preposition 'of'. 'Pie' is singular, so the verb is 'has'." }
];

const sentenceFragmentsQuiz: QuizQuestion[] = [
    { question: "Which of the following is a sentence fragment?", options: ["He ran.", "Because the dog was barking loudly.", "The game ended.", "Stop!"], correctAnswer: 1, explanation: "'Because the dog was barking loudly' is a dependent clause. It has a subject and verb but doesn't express a complete thought." },
    { question: "What is the best way to fix the fragment: 'After I finished my homework.'?", options: ["Add a period at the end.", "Attach it to an independent clause, like 'After I finished my homework, I watched TV.'", "Remove the word 'After'.", "Change 'finished' to 'finish'."], correctAnswer: 1, explanation: "A dependent clause must be connected to an independent clause to form a complete sentence." },
    { question: "A complete sentence must have a subject, a verb, and what else?", options: ["A capital letter.", "An object.", "A complete thought.", "At least five words."], correctAnswer: 2, explanation: "A complete sentence (or independent clause) must be able to stand on its own and make sense." }
];

const wordFormationQuiz: QuizQuestion[] = [
    { question: "What is the noun form of the verb 'achieve'?", options: ["achievable", "achieving", "achievement", "achiever"], correctAnswer: 2, explanation: "'Achievement' is the noun that represents the result of achieving something." },
    { question: "Complete the sentence: He showed great ___ in his work. (creative)", options: ["creation", "creatively", "creativity", "create"], correctAnswer: 2, explanation: "The sentence requires a noun to follow 'great'. 'Creativity' is the noun form." },
    { question: "What is the adjective form of the noun 'danger'?", options: ["dangerously", "endanger", "dangerous", "dangers"], correctAnswer: 2, explanation: "'Dangerous' is the adjective used to describe something that has danger." },
    { question: "What is the adverb form of the adjective 'quick'?", options: ["quicken", "quickness", "quickly", "quicker"], correctAnswer: 2, explanation: "Adverbs often end in '-ly' and describe how an action is performed. 'Quickly' is the correct adverb." }
];

const compareContrastQuiz: QuizQuestion[] = [
    { question: "Which method of organizing a compare/contrast paragraph discusses one subject completely before moving to the next?", options: ["Point-by-Point Method", "Block Method", "Chronological Method", "Cause-Effect Method"], correctAnswer: 1, explanation: "The Block Method (or Subject-by-Subject) presents all points for Subject A, and then all points for Subject B." },
    { question: "The word 'whereas' is a transitional device used to signal what?", options: ["Comparison", "Example", "Contrast", "Conclusion"], correctAnswer: 2, explanation: "'Whereas' is used to highlight a difference or contrast between two things." },
    { question: "What is the primary purpose of a comparison paragraph?", options: ["To explain differences", "To explain similarities", "To tell a story", "To argue a point"], correctAnswer: 1, explanation: "A comparison paragraph's main goal is to explain how two or more subjects are alike." }
];

const argumentativeParagraphQuiz: QuizQuestion[] = [
    { question: "What are the two core components of an argumentative paragraph?", options: ["Topic and conclusion", "Claims and evidence", "Introduction and summary", "Opinions and feelings"], correctAnswer: 1, explanation: "An argument consists of a claim (your opinion or stance) which is supported by evidence (facts, examples, expert research)." },
    { question: "What is the purpose of a counter-argument in an argumentative paragraph?", options: ["To confuse the reader", "To introduce a new topic", "To acknowledge and refute an opposing viewpoint", "To summarize the main points"], correctAnswer: 2, explanation: "Addressing a counter-argument shows you've considered other perspectives and strengthens your own position by showing why it's superior." },
    { question: "Which transitional word is best for introducing a conclusion?", options: ["First", "However", "For example", "Therefore"], correctAnswer: 3, explanation: "'Therefore' signals that a conclusion is being drawn based on the evidence presented." }
];

const processAnalysisParagraphQuiz: QuizQuestion[] = [
    { question: "A process analysis paragraph that explains how to do something (e.g., 'How to Bake a Cake') is called:", options: ["Informative", "Argumentative", "Directive", "Descriptive"], correctAnswer: 2, explanation: "A 'directive' process analysis gives instructions for the reader to follow." },
    { question: "What is the most crucial organizational pattern for a process analysis paragraph?", options: ["Order of importance", "Spatial order", "Compare and contrast", "Chronological order"], correctAnswer: 3, explanation: "The steps in a process must be explained in the order they are performed for the instructions to be clear and successful." },
    { question: "Which of the following transitional words would be most common in a process analysis paragraph?", options: ["Similarly", "In contrast", "Next", "For this reason"], correctAnswer: 2, explanation: "'Next' is a key word for showing the sequence of steps in a process." }
];

const coverLetterCvQuiz: QuizQuestion[] = [
    { question: "What is the primary purpose of a cover letter?", options: ["To list your complete work history", "To provide additional, detailed information on why you are qualified for a specific job", "To give a list of references", "To state your salary expectations"], correctAnswer: 1, explanation: "A cover letter complements your resume by providing context and showing your specific interest and qualifications for the job you are applying for." },
    { question: "A Curriculum Vitae (CV) is most commonly used in which field?", options: ["Retail", "Construction", "Academia", "Hospitality"], correctAnswer: 2, explanation: "A CV provides a comprehensive statement of educational background, teaching, and research experience, making it the standard in academic settings." },
    { question: "If an employer does not specifically ask for a cover letter, what is the best practice?", options: ["Do not send one.", "Send one anyway to show extra effort.", "Send a very short email instead.", "Send your resume twice."], correctAnswer: 1, explanation: "The text states, 'Even if the company doesn’t ask for one, you may want to include one anyway. It will show that you have put some extra effort into your application.'" }
];

const formalLetterQuiz: QuizQuestion[] = [
    { question: "When the recipient's name is unknown, what is the correct formal salutation?", options: ["Hey there,", "To Whom It May Concern:", "Dear friend,", "Hello,"], correctAnswer: 1, explanation: "'To Whom It May Concern:' or 'Dear Sir or Madam' are the standard formal salutations for an unknown recipient." },
    { question: "What should the first paragraph of a formal letter do?", options: ["Provide all the detailed evidence.", "State the purpose of the letter.", "Repeat your contact information.", "Offer a concluding thought."], correctAnswer: 1, explanation: "The first paragraph should be short and immediately state why you are writing (to make an enquiry, complain, request something, etc.)." },
    { question: "In a formal business letter, the recipient's name in the salutation is followed by a:", options: ["Comma (,)", "Semicolon (;)", "Period (.)", "Colon (:)"], correctAnswer: 3, explanation: "The text notes that 'the person's name is always followed by a colon (:) in a business letter, and not a comma.'" }
];

const runOnsQuiz: QuizQuestion[] = [
    { question: "Which of the following is a run-on (fused) sentence?", options: ["I like learning English, but it makes me tired.", "I like learning English it makes me tired.", "I like learning English; it makes me tired.", "I like learning English. It makes me tired."], correctAnswer: 1, explanation: "A run-on sentence incorrectly joins two complete sentences with no punctuation or conjunction." },
    { question: "What is a 'comma splice'?", options: ["Using too many commas in one sentence.", "Incorrectly joining two complete sentences with only a comma.", "Forgetting to use a comma before a conjunction.", "A type of run-on with no punctuation."], correctAnswer: 1, explanation: "A comma splice is the error of using just a comma to connect two independent clauses, like: 'My favorite spread is hummus, it is very garlicky.'" },
    { question: "Which of these is NOT a correct way to fix the following run-on: 'The storm passed quickly it caused a lot of damage.'", options: ["The storm passed quickly, it caused a lot of damage.", "The storm passed quickly; it caused a lot of damage.", "The storm passed quickly, and it caused a lot of damage.", "The storm passed quickly. It caused a lot of damage."], correctAnswer: 0, explanation: "Adding only a comma creates a comma splice, which is still an error. All the other options are valid ways to correct a run-on." }
];

const modifierQuiz: QuizQuestion[] = [
    { question: "Identify the error in: 'Expecting confusion, our plans were made.'", options: ["Misplaced Modifier", "Dangling Modifier", "No Error", "Comma Splice"], correctAnswer: 1, explanation: "This is a dangling modifier because the doer of the action 'Expecting confusion' is not stated. Who was expecting? The plans weren't." },
    { question: "Identify the error in: 'I showed my dog to the veterinarian with the fleas.'", options: ["Misplaced Modifier", "Dangling Modifier", "No Error", "Run-on Sentence"], correctAnswer: 0, explanation: "This is a misplaced modifier. The phrase 'with the fleas' logically describes the dog, but it is placed next to 'veterinarian', incorrectly suggesting the vet has fleas." },
    { question: "Identify the error in: 'Swimming out into the sea, the current grew stronger.'", options: ["Misplaced Modifier", "Dangling Modifier", "No Error", "Spelling Error"], correctAnswer: 1, explanation: "This is a dangling modifier. The sentence implies the 'current' was swimming. The actual swimmer is not mentioned." },
    { question: "Identify the error in: 'This typewriter is used by a secretary with a wide carriage.'", options: ["Misplaced Modifier", "Dangling Modifier", "No Error", "Punctuation Error"], correctAnswer: 0, explanation: "This is a misplaced modifier. The phrase 'with a wide carriage' is placed next to 'secretary', but it should describe the 'typewriter'." }
];

const parallelismQuiz: QuizQuestion[] = [
    { question: "Which sentence has faulty parallelism?", options: ["She likes running, swimming, and hiking.", "He wanted to read, write, and listen.", "They enjoy playing soccer and to watch movies.", "The tasks are to code, test, and deploy."], correctAnswer: 2, explanation: "The sentence mixes a gerund ('playing') with an infinitive ('to watch'). It should be 'playing soccer and watching movies' to be parallel." },
    { question: "Choose the sentence with correct parallel structure.", options: ["The production manager was asked to write his report quickly, accurately, and in a detailed manner.", "The production manager was asked to write his report quickly, with accuracy, and thoroughly.", "The production manager was asked to write his report quickly, accurately, and thoroughly.", "The production manager was asked to write a quick report, accurately, and thoroughly."], correctAnswer: 2, explanation: "This sentence correctly uses a parallel series of adverbs: 'quickly', 'accurately', and 'thoroughly'." },
    { question: "Which sentence correctly uses 'either...or'?", options: ["You can either pay now or you can pay later.", "Either you can pay now or pay later.", "You can either pay now or later.", "You either can pay now or pay later."], correctAnswer: 2, explanation: "The elements following 'either' (pay now) and 'or' (later) are parallel in function. The most concise correct form is 'either pay now or later'." },
    { question: "Which sentence maintains parallelism in a comparison?", options: ["The football team at Western is better than Queen’s.", "The football team at Western is better than the team at Queen’s.", "Playing football is better than to watch a game.", "To play football is better than watching a game."], correctAnswer: 1, explanation: "This sentence correctly compares two similar nouns: 'the football team at Western' and 'the team at Queen’s'. Comparing a team to a whole university is a faulty comparison." }
];

const confusingWordPairsData = [
    { pair: 'Accept/Except', words: [
        { word: 'accept', definition: 'A verb meaning “to agree to” or “to receive”', example: 'I accept your apology.' },
        { word: 'except', definition: 'A preposition meaning “excluding”', example: 'I like all vegetables except broccoli.' }
    ]},
    { pair: 'Affect/Effect', words: [
        { word: 'affect', definition: 'A verb meaning “to influence”', example: 'Will missing class affect my grade?' },
        { word: 'effect', definition: 'A noun meaning “result” or a verb meaning “to cause”', example: 'The effect of missing class will be a lower grade. (noun) Only the supervisor could effect change to the rules. (verb)' }
    ]},
    { pair: 'Allusion/Illusion', words: [
        { word: 'allusion', definition: 'A noun describing an indirect reference to something', example: 'The speaker made an allusion to a Greek myth.' },
        { word: 'illusion', definition: 'A noun indicating something that misleads or gives a false meaning or appearance', example: 'A magician uses illusion to entertain the audience.' }
    ]},
    { pair: 'Cite/Site/Sight', words: [
        { word: 'cite', definition: 'A verb meaning “to quote an example or authority”', example: 'You must cite all of your sources in your research paper.' },
        { word: 'site', definition: 'A noun meaning “a particular place”', example: 'We visited several tourist sites.' },
        { word: 'sight', definition: 'A noun describing the function of “seeing”', example: 'Human beings have five senses: sight, touch, taste, sound, and smell.' }
    ]},
    { pair: 'Compliment/Complement', words: [
        { word: 'compliment', definition: 'A noun that means “an expression of flattery, praise, or admiration”', example: 'Her compliment of my new dress made me smile.' },
        { word: 'complement', definition: 'A noun that means “to complete” or “to add to” something', example: 'Butter is the perfect complement for bread.' }
    ]},
    { pair: 'Council/Counsel', words: [
        { word: 'council', definition: 'A noun meaning “a group of people who meet together to make decisions”', example: 'Kamri was elected president of the school’s student council.' },
        { word: 'counsel', definition: 'A noun meaning “advice” or a verb meaning “to advise”', example: 'My mom gave me good counsel about living on my own. (noun) She counseled me to not procrastinate my homework. (verb)' }
    ]},
    { pair: 'Explicit/Implicit', words: [
        { word: 'explicit', definition: 'An adjective meaning “direct”', example: 'Professor Anderson gave explicit instructions for writing the paper.' },
        { word: 'implicit', definition: 'An adjective meaning “implied”', example: 'Her description of the party contained an implicit insult of the host.' }
    ]},
    { pair: 'Farther/Further', words: [
        { word: 'farther', definition: 'An adjective that describes an actual distance', example: 'My house is farther from campus than yours.' },
        { word: 'further', definition: 'An adjective meaning “more distant in degree, time, space, or quantity”', example: 'Nothing could be further from the truth.' }
    ]},
    { pair: 'Fewer/Less', words: [
        { word: 'fewer', definition: 'An adjective meaning “a small number” that refers to things that can be counted', example: 'Children have fewer teeth than adults.' },
        { word: 'less', definition: 'An adjective meaning “little” that refers to a general amount or non-countable measurement', example: 'I prefer less salt on my popcorn.' }
    ]},
    { pair: 'Good/Well', words: [
        { word: 'good', definition: 'An adjective meaning “suitable”', example: 'It was a good movie.' },
        { word: 'well', definition: 'An adverb meaning “in a proper manner”', example: 'She plays basketball well.' }
    ]},
    { pair: 'Imply/Infer', words: [
        { word: 'imply', definition: 'A verb meaning “to suggest or state indirectly” (refers to the speaker)', example: 'He implied that I wasn’t capable of completing the job.' },
        { word: 'infer', definition: 'A verb meaning “to conclude” (refers to the listener)', example: 'I inferred there was trouble from the sight of the police cars.' }
    ]},
    { pair: 'Its/It’s', words: [
        { word: 'its', definition: 'A personal possessive pronoun of “it”', example: 'The bird broke its wing.' },
        { word: 'it’s', definition: 'A contraction meaning “it is” or “it has”', example: 'Unfortunately, it’s time to leave.' }
    ]},
    { pair: 'Lay/Lie', words: [
        { word: 'lay', definition: 'A verb that means “to put or place” and that needs a direct object', example: 'Lay the book on the table.' },
        { word: 'lie', definition: 'A verb that means “to rest or recline” and that takes no direct object', example: 'I’m going to lie down for a while.' }
    ]},
    { pair: 'Loose/Lose', words: [
        { word: 'loose', definition: 'An adjective meaning “not tight”', example: 'I like to wear loose clothing.' },
        { word: 'lose', definition: 'A verb that means “to misplace” or “to be defeated”', example: 'I hate it when I lose my keys.' }
    ]},
    { pair: 'May be/Maybe', words: [
        { word: 'may be', definition: 'A verb phrase meaning “it might be possible”', example: 'The storm may be more hazardous than we thought.' },
        { word: 'maybe', definition: 'An adverb showing possibility', example: 'Maybe you should go to the doctor.' }
    ]},
    { pair: 'Principal/Principle', words: [
        { word: 'principal', definition: 'A noun meaning “the head of a school” or an adjective meaning “most important”', example: 'Mrs. Smith, the principal of the school, is a very energetic woman. (noun)' },
        { word: 'principle', definition: 'A noun meaning “a basic truth”', example: 'Lying is against my principles.' }
    ]},
    { pair: 'Quite/Quiet/Quit', words: [
        { word: 'quite', definition: 'An adverb meaning “whole” or “complete”', example: 'He is quite thorough in his calculations.' },
        { word: 'quiet', definition: 'An adjective meaning “not making noise”', example: 'Please be quiet; the baby is sleeping.' },
        { word: 'quit', definition: 'A verb meaning “to stop” or “give up”', example: 'I quit my job last Thursday.' }
    ]},
    { pair: 'Set/Sit', words: [
        { word: 'set', definition: 'A verb meaning “to place” and requiring a direct object', example: 'Ashley set her books on the table.' },
        { word: 'sit', definition: 'A verb meaning “to be seated” and that takes no direct object', example: 'Come sit by me.' }
    ]},
    { pair: 'Than/Then', words: [
        { word: 'than', definition: 'A conjunction introducing a second element in a comparison', example: 'I am taller than my sister.' },
        { word: 'then', definition: 'An adverb meaning “at that time,” “next,” or “after”', example: 'He picked up the tickets, and then he picked up his date.' }
    ]},
    { pair: 'There/Their/They’re', words: [
        { word: 'there', definition: 'An adverb meaning “in that place”', example: 'Put the books down there.' },
        { word: 'their', definition: 'A personal possessive pronoun for “they”', example: 'It’s their fault!' },
        { word: 'they’re', definition: 'A contraction for “they are”', example: 'They’re going to eat dinner at seven.' }
    ]},
    { pair: 'Thorough/Through/Threw', words: [
        { word: 'thorough', definition: 'An adjective meaning “complete in all respects”', example: 'Steve did a thorough job washing my car.' },
        { word: 'through', definition: 'A preposition meaning “in one side and out another side”', example: 'To get to my apartment, you must drive through the tunnel.' },
        { word: 'threw', definition: 'The irregular past tense form of the verb “throw”', example: 'Chris threw the ball at me.' }
    ]},
    { pair: 'To/Too/Two', words: [
        { word: 'to', definition: 'Either a preposition or the initial part of an infinitive verb phrase', example: 'My mom sent me to the store. (preposition)' },
        { word: 'too', definition: 'An adverb meaning “also”', example: 'I like dancing, and I like singing, too.' },
        { word: 'two', definition: 'The number 2', example: 'I have two dogs.' }
    ]},
    { pair: 'Weather/Whether', words: [
        { word: 'weather', definition: 'A noun referring to the condition of the atmosphere', example: 'We are having unusual weather for this time of year.' },
        { word: 'whether', definition: 'A conjunction that indicates a choice between things', example: 'Sarah couldn’t decide whether she should go to the dance or stay home.' }
    ]},
    { pair: 'Whose/Who’s', words: [
        { word: 'whose', definition: 'A personal possessive pronoun for “who”', example: 'Whose book is that anyway?' },
        { word: 'who’s', definition: 'A contraction for “who is” or “who has”', example: 'Who’s here?' }
    ]},
    { pair: 'Your/You’re', words: [
        { word: 'your', definition: 'A personal possessive pronoun for “you”', example: 'Is that your new car?' },
        { word: 'you’re', definition: 'A contraction for “you are”', example: 'You’re a good friend.' }
    ]}
];

const confusingWordPairsQuiz: QuizQuestion[] = [
    { question: "The weather will ___ our plans for the picnic.", options: ["affect", "effect"], correctAnswer: 0, explanation: "'Affect' is the verb meaning 'to influence'. 'Effect' is usually a noun meaning 'result'." },
    { question: "I like all of those colors ___ for the blue one.", options: ["accept", "except"], correctAnswer: 1, explanation: "'Except' is a preposition meaning 'excluding'. 'Accept' is a verb meaning 'to receive'." },
    { question: "___ going to the party later.", options: ["There", "Their", "They're"], correctAnswer: 2, explanation: "'They're' is a contraction for 'they are'. 'Their' is possessive, and 'there' refers to a place." },
    { question: "This is a matter of ___, not of law.", options: ["principal", "principle"], correctAnswer: 1, explanation: "'Principle' is a noun meaning a fundamental truth or rule. 'Principal' means the head of a school or 'most important'." },
    { question: "The bird has broken ___ wing.", options: ["its", "it's"], correctAnswer: 0, explanation: "'Its' is the possessive pronoun. 'It's' is a contraction for 'it is' or 'it has'." },
    { question: "Please ___ the book on the table.", options: ["lay", "lie"], correctAnswer: 0, explanation: "'Lay' means 'to place' and takes an object ('the book'). 'Lie' means 'to recline' and does not take an object." },
    { question: "I am taller ___ my brother.", options: ["than", "then"], correctAnswer: 0, explanation: "'Than' is used for comparisons. 'Then' refers to time." },
    { question: "We visited several tourist ___ on our trip.", options: ["cites", "sites", "sights"], correctAnswer: 1, explanation: "'Site' means a place. 'Cite' means to quote, and 'sight' relates to vision." },
    { question: "The magician created an optical ___.", options: ["allusion", "illusion"], correctAnswer: 1, explanation: "An 'illusion' is a false perception. An 'allusion' is an indirect reference." },
    { question: "Can you offer me some ___?", options: ["council", "counsel"], correctAnswer: 1, explanation: "'Counsel' means advice. 'Council' is a group of people." }
];

const phrasalVerbsData = [
    { verb: 'Pick up', meaning: 'answer a telephone call.', example: "I kept calling her but she wouldn't pick up, so I couldn't tell her the news." },
    { verb: 'Speak up', meaning: 'talk more loudly.', example: "(On the phone) Could you speak up, please? I can't hear you properly." },
    { verb: 'Hang up (on sb.)', meaning: 'end a telephone call.', example: "She hung up on me when I told her what I'd done." },
    { verb: 'Chill out', meaning: 'calm down and relax.', example: "At the end of the day, I just want to put my feet up and chill out before going to bed." },
    { verb: 'Doze off', meaning: 'fall lightly asleep.', example: "I don't take a real nap after lunch, I simply doze off for a bit in front of the TV." },
    { verb: 'Run out of (sth.)', meaning: 'finish one’s supply of something.', example: "We've run out of eggs; could you go and get some more, please?" },
    { verb: 'Put sth. back', meaning: 'replace something.', example: "Remember to put the books back on the shelves when you finish reading them." },
    { verb: 'Look after sb./sth.', meaning: 'take care of something or someone.', example: "I normally ask my parents to look after my dog when I'm on holiday abroad." },
    { verb: 'Talk back to sb.', meaning: 'reply defiantly or insolently.', example: "Unfortunately, all children talk back to their parents from time to time." },
    { verb: 'Go for sth.', meaning: 'decide on something; choose.', example: "(In a restaurant) I think I'll go for the steak this time. I didn't like the fish the other day." },
    { verb: 'Break up (with sb.)', meaning: 'end a romantic relationship with someone.', example: "After they broke up, he didn't leave his house for a week." },
    { verb: 'Break (sth.) down', meaning: 'stop or cause to stop functioning.', example: "My TV seems to be breaking down all the time." },
    { verb: 'Hang (sth.) out (to dry)', meaning: 'hang from a clothes line to dry.', example: "I don't mind ironing, but I hate hanging the clothes out to dry." },
    { verb: 'Wash (sth.) up', meaning: 'clean crockery and cutlery after use.', example: "I don't have to wash up any more; I bought myself a dishwasher." },
    { verb: 'Warm sth. up', meaning: 'reheat previously cooked food or drink.', example: "I sometimes have to warm up my coffee because it takes me a whole morning to drink it." },
    { verb: 'Heat sth. up', meaning: 'make or become hot or warm.', example: "I think we can heat up yesterday's pizza and have it for dinner, right?" },
    { verb: 'Look for sth./sb.', meaning: 'try to find something or someone.', example: "Jack was looking for his phone everywhere, but couldn't find it." },
    { verb: 'Fall out with sb.', meaning: 'have an argument and stop being friends.', example: "They were flat mates for two years, but then they fell out and never spoke to each other again." },
    { verb: 'Come down with (an illness)', meaning: 'begin to suffer from a specified illness.', example: "Oh, god! I think I'm coming down with flu. I might not go to work tomorrow." },
    { verb: 'Tear sth. out', meaning: 'to pull or be pulled apart, or to pull pieces off.', example: "He tore out the pages that he didn't want anyone to read." },
    { verb: 'Rip sth. up', meaning: 'tear something violently into small pieces so as to destroy it.', example: "She ripped up her pile of old letters and put them in the bin." },
    { verb: 'Plug sth. in', meaning: 'connect an electrical appliance to the mains by inserting a plug in a socket.', example: "I need to plug in my phone; it's completely out of juice." },
    { verb: 'Pay sb./sth. back', meaning: 'repay some money or a loan to someone.', example: "If you lend me the money, I swear I'll pay you back by Friday." },
    { verb: 'Print sth. out', meaning: 'produce a paper copy of information stored on a computer.', example: "My boss asked me to print out the report and give it to him." },
    { verb: 'Give in (to sb./sth.)', meaning: 'accept someone’s wish or cease fighting; admit defeat.', example: "He reluctantly gave in to the pressure they were putting on him." },
    { verb: 'Work sth. out', meaning: 'find or try to find the answer to something; solve a sum or determine an amount by calculation.', example: "I couldn’t work out whether it was a band playing or a record." },
    { verb: 'Give up', meaning: 'stop making an effort; admit defeat.', example: "It's not like you to give up so easily on an assignment so early after starting school." },
    { verb: 'Put up with sth./sb.', meaning: 'tolerate, endure, bear.', example: "I'm leaving so I don't have to put up with you anymore." },
    { verb: 'Turn sth. on', meaning: 'adjust a tap or switch in order to start the operation or flow of something.', example: "She turned her PC on and opened her browser." },
    { verb: 'Log in', meaning: 'go through the procedures to begin use of a computer, database, or system.', example: "I tried to log in with my username, but I couldn't remember my password." },
    { verb: 'Go off', meaning: '(of an alarm) begin to sound.', example: "From the time my alarm clock goes off, I am beginning my workout." },
    { verb: 'Wake (sb.) up', meaning: 'emerge or cause someone to emerge from sleep.', example: "I woke up at 7 o’clock." },
    { verb: 'Get (sb.) up', meaning: 'rise or cause someone to rise from bed after sleeping.', example: "I got up feeling tired and disoriented." },
    { verb: 'Put sth. on', meaning: 'place a garment, jewellery, etc. on part of one’s body', example: "I put on my watch and set off a little late." },
    { verb: 'Dress up', meaning: 'put on smart or formal clothes.', example: "I only dress up on special occasions, like weddings or other celebrations." },
    { verb: 'Tidy up (sth.)', meaning: 'bring order to; arrange neatly.', example: "The children don't like tidying up their bedrooms, but they always do it." },
    { verb: 'Switch sth. on', meaning: 'start the flow or operation of something by means of a tap, switch, or button.', example: "She switched on the TV to watch her favourite show." },
    { verb: 'Take sth. off', meaning: 'remove clothing from one’s or another’s body.', example: "I took off my shoes and lay down on the sofa." },
    { verb: 'Warm up', meaning: 'prepare for physical exertion or a performance by exercising or practicing gently beforehand.', example: "I always warm up thoroughly before going out for a jog." },
    { verb: 'Work out', meaning: 'engage in vigorous physical exercise.', example: "John tries to work out three or four times a week at the local gym." },
    { verb: 'Let sb. in', meaning: 'admit someone to a room, building, or area.', example: "We let our lovely dog in the house every morning." },
    { verb: 'Come in', meaning: 'enter a room, building, or other place.', example: "Please, come in and sit down." },
    { verb: 'Move over', meaning: 'adjust one’s position to make room for someone else.', example: "Could you guys move over so I can sit down as well, please?" },
    { verb: 'Kick sb. out', meaning: 'expel or dismiss someone.', example: "They kicked me out of the club after the fight." },
    { verb: 'Drink up', meaning: 'quickly consume the rest of a drink.', example: "She drank up what was left of her beer and left in a hurry." }
];

const phrasalVerbsQuiz: QuizQuestion[] = [
    { question: "I need to ___ my phone; it's completely out of juice.", options: ["turn on", "plug in", "log in", "heat up"], correctAnswer: 1, explanation: "'Plug in' means to connect an electrical device to a power source." },
    { question: "What does it mean to 'put up with' something?", options: ["To build something", "To store something", "To tolerate something", "To get rid of something"], correctAnswer: 2, explanation: "'To put up with' means to endure or tolerate an annoying or unpleasant situation." },
    { question: "He reluctantly ___ to the pressure they were putting on him.", options: ["gave in", "gave up", "worked out", "paid back"], correctAnswer: 0, explanation: "'To give in' means to cease fighting or arguing; to admit defeat." },
    { question: "When your alarm clock starts ringing, you can say it ___.", options: ["goes off", "turns on", "wakes up", "gets up"], correctAnswer: 0, explanation: "The phrasal verb 'go off' is commonly used for alarms starting to sound." },
    { question: "After they ___, he didn't leave his house for a week.", options: ["fell out", "broke up", "came down", "dozed off"], correctAnswer: 1, explanation: "'To break up' means to end a romantic relationship." },
    { question: "We've completely ___ sugar. I need to buy some more.", options: ["run out of", "looked for", "gone for", "tidied up"], correctAnswer: 0, explanation: "'To run out of' something means to use all of it and have none left." },
    { question: "Could you please ___? I can't hear you.", options: ["speak up", "chill out", "warm up", "hang up"], correctAnswer: 0, explanation: "'Speak up' means to talk more loudly." },
    { question: "Don't forget to ___ the lights when you leave.", options: ["take off", "switch on", "switch off", "put on"], correctAnswer: 2, explanation: "'Switch off' (or 'turn off') is the phrasal verb for deactivating lights. 'Switch on' is the opposite." },
    { question: "I can't believe she ___ on me while I was talking!", options: ["picked up", "hung up", "talked back", "looked after"], correctAnswer: 1, explanation: "'To hang up on someone' means to end a phone call abruptly while they are still talking." },
    { question: "It's important to ___ before you do any strenuous exercise.", options: ["work out", "warm up", "chill out", "doze off"], correctAnswer: 1, explanation: "'To warm up' means to prepare for physical exertion by exercising gently beforehand." }
];

const ConfusingWordPairsComponent = () => (
    <div>
        <p>Some words in English look or sound similar but have very different meanings. Using the wrong word can change the entire meaning of your sentence. This section will help you understand the differences between some of the most commonly confused word pairs.</p>
        {confusingWordPairsData.map((item, index) => (
            <div key={index} className="word-entry">
                <h3>{index + 1}. {item.pair}</h3>
                {item.words.map((wordData, wordIndex) => (
                    <div key={wordIndex} style={{ marginTop: '1rem' }}>
                        <p><strong>{wordData.word}:</strong> {wordData.definition}</p>
                        <p><em>EXAMPLE: {wordData.example}</em></p>
                    </div>
                ))}
            </div>
        ))}
        <Quiz questions={confusingWordPairsQuiz} />
    </div>
);

const PhrasalVerbsComponent = () => (
    <div>
        <p>A phrasal verb is a verb that is made up of a main verb together with an adverb or a preposition, or both. Typically, their meaning is not obvious from the meanings of the individual words themselves. You should know that <strong>sb.</strong> stands for "somebody" and <strong>sth.</strong> stands for "something".</p>
        {phrasalVerbsData.map((item, index) => (
            <div key={index} className="word-entry">
                <h3>{index + 1}. {item.verb}</h3>
                <p><strong>Meaning:</strong> {item.meaning}</p>
                <p><em>Example: {item.example}</em></p>
            </div>
        ))}
        <Quiz questions={phrasalVerbsQuiz} />
    </div>
);


const WordFormationData = [
  ['accept', 'acceptance', 'acceptable', ''],
  ['achieve', 'achievement', 'achievable', ''],
  ['act', 'action/activity', 'active', 'actively'],
  ['add', 'addition', 'additional', ''],
  ['adjust', 'adjustment', 'adjustable', ''],
  ['admire', 'admiration', 'admirable', ''],
  ['advise', 'advice', 'advisable', ''],
  ['amass', 'mass', 'massive', 'massively'],
  ['annoy', 'annoyance', 'annoying', ''],
  ['approach', 'approach', 'approachable', ''],
  ['attend', 'attention', 'attentive', ''],
  ['attract', 'attraction', 'attractive', ''],
  ['avoid', 'avoidance', 'avoidable', ''],
  ['believe', 'belief', 'believable', ''],
  ['blacken', 'blackness', 'black', ''],
  ['bleed', 'blood', 'bloody', ''],
  ['bore', 'boredom', 'boring', ''],
  ['breathe', 'breath', 'breathing', ''],
  ['bury', 'burial', 'buried', ''],
  ['care', 'care', 'careful', 'carefully'],
  ['challenge', 'challenge', 'challenging', ''],
  ['choose', 'choice', 'chosen', ''],
  ['clear', 'clarity', 'clear', 'clearly'],
  ['collect', 'collection', 'collective', 'collectively'],
  ['comfort', 'comfort', 'comfortable', 'comfortably'],
  ['confuse', 'confusion', 'confused', ''],
  ['continue', 'continuity', 'continuous', 'continuously'],
  ['create', 'creation', 'creative', 'creatively'],
  ['decide', 'decision', 'decisive', ''],
  ['decorate', 'decoration', 'decorative', ''],
  ['delight', 'delight', 'delightful', 'delightfully'],
  ['destroy', 'destruction', 'destructive', 'destructively'],
  ['develop', 'development', 'developing', ''],
  ['die', 'death', 'dead', ''],
  ['differ', 'difference', 'different', 'differently'],
  ['educate', 'education', 'educative', ''],
  ['encourage', 'courage', 'courageous', 'courageously'],
  ['explain', 'explanation', 'explainable', ''],
  ['fascinate', 'fascination', 'fascinating', ''],
  ['fly', 'flight', 'flying', ''],
  ['force', 'force', 'forceful', 'forcefully'],
  ['grow', 'growth', 'growing', 'growingly'],
  ['harm', 'harm', 'harmful', 'harmfully'],
  ['hate', 'hatred', 'hateful', 'hatefully'],
  ['heal', 'health', 'healthy', 'healthily'],
  ['hope', 'hope', 'hopeful', 'hopefully'],
  ['identify', 'identification/identity', 'identified/identifying', ''],
  ['impress', 'impression', 'impressive', 'impressively'],
  ['inform', 'information', 'informative', ''],
  ['injure', 'injury', 'injurious', 'injuriously'],
  ['instruct', 'instruction', 'instructive', ''],
  ['invent', 'invention', 'inventive', ''],
  ['live', 'life/liveliness', 'alive/lively', 'livingly'],
  ['lose', 'loss', 'lost', ''],
  ['move', 'movement', 'movable', 'movingly'],
  ['nationalize', 'nationality/nation', 'national', 'nationwide'],
  ['observe', 'observation', 'observatory', ''],
  ['perform', 'performance', 'performing', ''],
  ['permit', 'permission', 'permissible', ''],
  ['persuade', 'persuasion', 'persuasive', ''],
  ['please', 'pleasure', 'pleasant', ''],
  ['popularize', 'popularity', 'popular', ''],
  ['quicken', 'quickness', 'quick', 'quickly'],
  ['sadden', 'sadness', 'sad', 'sadly'],
  ['secure', 'security', 'secured', 'securely'],
  ['see', 'sight/scene', 'seen/scenic', ''],
  ['speed', 'speed', 'speedy', 'speedily']
];

const academicWordList1Data = [
    { word: 'aberrant', definition: 'markedly different from an accepted norm', examples: ['If my aunt does not take her medication, she will have aberrant mood swings.', 'The drunken man’s aberrant conduct drew the police officer’s attention.'] },
    { word: 'aesthetic', definition: 'characterized by an appreciation of beauty or good taste', examples: ['The committee did not attempt to make aesthetic judgements.', 'Maybe it was time they started paying more attention to the aesthetic value of things.'] },
    { word: 'aggregate', definition: 'a sum total of many heterogeneous things taken together', examples: ['The producers will aggregate singers into groups based on gender and age.', 'The fire drill shows our ability to aggregate in preselected destinations.'] },
    { word: 'amalgamate', definition: 'bring or combine together or with something else', examples: ['The two companies will amalgamate in a mutually beneficial merger next week.', 'Because of budget cuts, the two schools were forced to amalgamate into one building.'] },
    { word: 'ambiguous', definition: 'having more than one possible meaning', examples: ['Instead of being ambiguous with your words, be clearer and more specific.', 'With an ambiguous plot, no one could understand the film\'s premise.'] },
    { word: 'ambivalence', definition: 'mixed feelings or emotions', examples: ['Tad felt a great deal of ambivalence about accepting the new position.', 'Many people show ambivalence towards technology.'] },
    { word: 'analogous', definition: 'similar or equivalent in some respects', examples: ['All of the actors reading for the role were analogous to each other in appearance.', 'We couldn’t decide between the two tiles because they were analogous to one another.'] },
    { word: 'anomalous', definition: 'deviating from the general or common order or type', examples: ['He is in an anomalous position as the only part-time worker in the firm.', 'In fact, the anomalous status gave him greater leeway.'] },
    { word: 'antipathy', definition: 'a feeling of intense dislike', examples: ['After serving in the war, he developed an antipathy to guns.', 'After hearing about public antipathy to his programs, the candidate hired a new consultant.'] },
    { word: 'apprise', definition: 'inform somebody of something', examples: ['The scouts went back to apprise their commanding officer of the enemy’s location.', 'Each week, the teachers apprise parents of their students’ progress.'] },
    { word: 'approbation', definition: 'official acceptance or agreement', examples: ['I need to write a powerful resume to gain approbation from an employer.', 'You cannot take prescription medication without a doctor\'s approbation.'] },
    { word: 'appropriate', definition: 'suitable for a particular person, place, or situation', examples: ['The appropriate response to a gift is to thank the giver.', 'Her speech was appropriate for the audience.'] },
    { word: 'artless', definition: 'simple and natural; without cunning or deceit', examples: ['My artless comment was mistaken for rudeness.', 'The child asked many artless questions.'] },
    { word: 'audacious', definition: 'disposed to venture or take risks', examples: ['Your plan of going abroad is an audacious decision.', 'He described the plan as ambitious and audacious.'] },
    { word: 'autonomous', definition: 'existing as an independent entity', examples: ['Teachers aim to help children become autonomous learners.', 'His philosophy is about becoming an autonomous individual.'] },
    { word: 'aver', definition: 'declare or affirm solemnly and formally as true', examples: ['I aver that I have spoken the truth.', 'I still aver that his report is true.'] },
    { word: 'banal', definition: 'repeated too often; overfamiliar through overuse', examples: ['It was just another banal newspaper story.', 'Melissa murmured some banal phrases of encouragement.'] },
    { word: 'beneficent', definition: 'doing or producing good', examples: ['Many beneficent projects have to be foregone if sufficient funds are lacking.', 'The farm was under the care of a beneficent power.'] },
    { word: 'bombastic', definition: 'ostentatiously lofty in style', examples: ['He is best known for three rather bombastic poems.', 'The candidate spoke in a bombastic way of all that he would do if elected.'] },
    { word: 'boorish', definition: 'ill-mannered and coarse in behavior or appearance', examples: ['I found him rather boorish and aggressive.', 'He disgusted many with his boorish behaviour.'] },
];

const academicWordList1Quiz: QuizQuestion[] = [
    { question: "Which word means 'markedly different from an accepted norm'?", options: ["Aesthetic", "Aberrant", "Aggregate", "Ambiguous"], correctAnswer: 1, explanation: "'Aberrant' describes something that deviates from what is normal or expected." },
    { question: "If a plot is 'ambiguous', it is...", options: ["Exciting", "Clear", "Having more than one possible meaning", "Boring"], correctAnswer: 2, explanation: "Something that is ambiguous is open to more than one interpretation." },
    { question: "What is 'antipathy'?", options: ["A feeling of intense dislike", "A feeling of mixed emotions", "A feeling of sympathy", "A feeling of joy"], correctAnswer: 0, explanation: "'Antipathy' is a deep-seated feeling of dislike or aversion." },
    { question: "An 'audacious' plan is one that is...", options: ["Careful and cautious", "Simple and easy", "Bold and risky", "Secretive"], correctAnswer: 2, explanation: "Audacious means showing a willingness to take surprisingly bold risks." },
    { question: "A 'banal' story is...", options: ["Original and fresh", "Full of complex characters", "Tragic and sad", "Boringly ordinary and unoriginal"], correctAnswer: 3, explanation: "Banal is used to describe something that is so lacking in originality as to be obvious and boring." },
    { question: "To 'apprise' someone of a situation is to...", options: ["Ask them for help", "Hide information from them", "Inform them", "Criticize them"], correctAnswer: 2, explanation: "To apprise someone is to inform or tell them something." },
    { question: "What is the best synonym for 'beneficent'?", options: ["Harmful", "Selfish", "Kind and generous", "Wealthy"], correctAnswer: 2, explanation: "Beneficent means doing or producing good; it is associated with kindness and charity." },
    { question: "A 'boorish' person is someone who is...", options: ["Polite and well-mannered", "Shy and quiet", "Rough and bad-mannered", "Educated and intelligent"], correctAnswer: 2, explanation: "Boorish behavior is ill-mannered and coarse." },
    { question: "An 'autonomous' entity is...", options: ["Dependent on others", "Controlled by the government", "Part of a larger group", "Independent and self-governing"], correctAnswer: 3, explanation: "Autonomous means having the freedom to govern itself or control its own affairs." },
    { question: "If you 'aver' something, you...", options: ["Question it", "Declare it to be true", "Deny it", "Whisper it"], correctAnswer: 1, explanation: "To aver is to state or assert something strongly and confidently." }
];

const academicWordList2Data = [
    { word: 'incongruity', definition: 'the quality of disagreeing; being unsuitable and inappropriate', examples: ["The incongruity between the decisions of the parents can ruin a child’s life.", "There is a huge sense of incongruity between what he says and what he does."] },
    { word: 'inconsequential', definition: 'lacking worth or importance', examples: ["Worrying about inconsequential tasks will prevent you from doing projects which really matter.", "Despite the teacher’s warning, the students would not stop their inconsequential chatter."] },
    { word: 'incorporate', definition: 'make into a whole or make part of a whole', examples: ["No definition is complete without incorporating examples.", "We can incorporate this information into our report."] },
    { word: 'indeterminate', definition: 'not fixed or known in advance', examples: ["We are expecting an indeterminate number of guests.", "The judge sentenced the drunk driver to an indeterminate prison stretch of seven to fifteen years."] },
    { word: 'indigence', definition: 'a state of extreme poverty or destitution', examples: ["Their indigence appalled him.", "The luxury of one class is counterbalanced by the indigence of another."] },
    { word: 'indolent', definition: 'disinclined to work or exertion', examples: ["The natives were allowed to live the indolent life of the tropics.", "Rather than fetch the ball, the indolent dog decided to take a nap."] },
    { word: 'inert', definition: 'unable to move or resist motion', examples: ["After being sprayed with the poison, the fly was inert and could not move.", "He lay, inert, in his bed."] },
    { word: 'ingenuous', definition: 'lacking in sophistication or worldliness', examples: ["He seemed too ingenuous for a reporter.", "It is ingenuous to suppose that money did not play a part in his decision."] },
    { word: 'inherent', definition: 'existing as an essential constituent or characteristic', examples: ["Most mothers have an inherent need to protect their children.", "There was an inherent weakness in the design."] },
    { word: 'innocuous', definition: 'not injurious to physical or mental health', examples: ["While you may think bullying is innocuous, it leaves a lasting scar on its victim.", "His comment seemed perfectly innocuous."] },
    { word: 'insensible', definition: 'barely able to be perceived', examples: ["We are not insensible of your kindness.", "She remained insensible of the dangers that lay ahead."] },
    { word: 'insinuate', definition: 'suggest in an indirect or covert way; give to understand', examples: ["Many dictators use propaganda to insinuate fear among the public.", "He tried to insinuate himself into the boss's favor."] },
    { word: 'insipid', definition: 'lacking interest or significance or impact', examples: ["After an hour of insipid conversation, I left.", "On the surface she seemed meek, rather insipid."] },
    { word: 'insularity', definition: 'the state of being isolated or detached', examples: ["Part of this is explained by the neighborhood's insularity.", "The way they lived then was remarkable for its innocence and its insularity."] },
    { word: 'intractable', definition: 'difficult to manage or mold', examples: ["Additional police officers were called to the scene when the crowd became intractable.", "We are facing an intractable problem."] },
    { word: 'inundate', definition: 'overwhelm someone with things or people to deal with, or fill or cover with water', examples: ["We have been inundated with requests for help.", "The fields were inundated with flood."] },
    { word: 'inured', definition: 'made tough by habitual exposure', examples: ["After living here for years I've become inured to the cold climate.", "Doctors become inured to death."] },
    { word: 'invective', definition: 'abusive language used to express blame or censure', examples: ["He retorted the invective on her.", "A woman had hurled racist invective at the family."] },
    { word: 'irresolute', definition: 'uncertain how to act or proceed', examples: ["The irresolute spend the most precious moments of life regretting.", "He is never irresolute or inactive."] },
    { word: 'laconic', definition: 'brief and to the point', examples: ["She had a laconic explanation of the matter.", "The manner is laconic yet earnest."] },
    { word: 'lassitude', definition: 'a feeling of lack of interest or energy', examples: ["I was overcome by lassitude.", "Neither illness nor lassitude prevented him from going on with his work."] },
    { word: 'laud', definition: 'praise, glorify, or honor', examples: ["He was lauded for his courage.", "They lauded the former president as a hero."] },
    { word: 'lethargic', definition: 'deficient in alertness or activity', examples: ["The weather made her listless and lethargic.", "He felt too miserable and lethargic to get dressed."] },
    { word: 'levee', definition: 'an embankment built to prevent a river from overflowing', examples: ["Risks in levee engineering caused by many uncertainty factors are cared about by people.", "Look at that long levee of logs."] },
    { word: 'levity', definition: 'a manner lacking seriousness', examples: ["Your levity is unseemly at this time.", "His remarks injected a note of levity into the proceedings."] },
    { word: 'log', definition: 'a segment of the trunk of a tree when stripped of branches', examples: ["He balanced himself on a log.", "Tom put another log on the fire."] },
    { word: 'loquacious', definition: 'full of trivial conversation', examples: ["His loquacious humour infected every one.", "Fishes in a public aquarium grow loquacious, oblivious of their lack of privacy."] },
    { word: 'lucid', definition: 'transparently clear; easily understandable', examples: ["She gave a clear and lucid account of her plans for the company's future.", "You must write in a clear and lucid style."] },
    { word: 'malleable', definition: 'capable of being shaped or bent', examples: ["Knowledge gives you power by making you less malleable to negative influences.", "Unfortunately, most teenagers are malleable and give in to peer pressure rather easily."] },
    { word: 'maverick', definition: 'someone who exhibits independence in thought and action', examples: ["My maverick boss has made his fortune by using a selling strategy different from that of his competitors.", "He was too much of a maverick ever to hold high office."] },
    { word: 'mendacious', definition: 'given to lying', examples: ["She gave us a mendacious report.", "Some of these statements are misleading and some downright mendacious."] },
    { word: 'metamorphosis', definition: 'striking change in appearance or character or circumstances', examples: ["She had undergone an amazing metamorphosis from awkward schoolgirl to beautiful woman.", "The metamorphosis was something to behold."] },
    { word: 'meticulous', definition: 'marked by precise accordance with details', examples: ["This accounting job requires a meticulous person.", "The trip involved meticulous planning."] },
    { word: 'misanthrope', definition: 'someone who dislikes people in general', examples: ["After I was kidnapped and held hostage for a week, I became a misanthrope and distrusted everyone.", "Living in a crime-filled city will turn anyone into a nervous misanthrope."] },
    { word: 'mitigate', definition: 'lessen or to try to lessen the seriousness or extent of', examples: ["It is unclear how to mitigate the effects of tourism on the island.", "Governments should endeavour to mitigate distress."] },
    { word: 'mundane', definition: 'found in the ordinary course of events', examples: ["It was hard to return to mundane matters after such excitement.", "Initially, the work was pretty mundane."] },
    { word: 'negate', definition: 'make ineffective by counterbalancing the effect of', examples: ["They overlook the human ability to negate, which lies at the root of thinking.", "These facts negate your theory."] },
    { word: 'neophyte', definition: 'any new participant in some activity', examples: ["Even the best golfer in the world was once a neophyte at the sport of golf.", "The neophyte began to stammer out a reply, but fell silent."] },
    { word: 'officious', definition: 'intrusive in a meddling or offensive manner', examples: ["We were tired of being pushed around by officious civil servants.", "He's an officious little man and widely disliked in the company."] },
    { word: 'paragon', definition: 'a perfect embodiment of a concept', examples: ["As a paragon of purity, a nun would never dress inappropriately.", "It would have taken a paragon of virtue not to feel jealous."] },
    { word: 'partisan', definition: 'prejudiced or in favour of a particular person, cause or thing', examples: ["The audience was very partisan, and refused to listen to the points she was making in her speech.", "He is clearly too partisan to be a referee."] },
    { word: 'pathological', definition: 'relating to the study of diseases', examples: ["My sister is a pathological liar who never tells the truth about anything.", "I have got a pathological fear of heights."] },
    { word: 'paucity', definition: 'an insufficient quantity or number', examples: ["There is a paucity of information on the ingredients of many cosmetics.", "The paucity of fruit was caused by the drought."] },
    { word: 'pedantic', definition: 'marked by a narrow focus on or display of learning', examples: ["His lecture was so pedantic and uninteresting.", "Some people can be very pedantic about punctuation."] },
    { word: 'penchant', definition: 'a strong liking', examples: ["Her penchant for disappearing for days at a time worries her family.", "He carried his penchant for secrecy to great lengths."] },
    { word: 'penury', definition: 'a state of extreme poverty or destitution', examples: ["Hardship and penury wore him out before his time.", "He was brought up in penury, without education."] },
    { word: 'perennial', definition: 'lasting an indefinitely long time', examples: ["I wonder at her perennial youthfulness.", "We face the perennial problem of not having enough money."] },
    { word: 'perfidious', definition: 'tending to betray', examples: ["Your perfidious gossip is malicious and dangerous.", "The company was betrayed by its perfidious allies."] },
    { word: 'perfunctory', definition: 'hasty and without attention to detail; not thorough', examples: ["They conducted a perfunctory examination.", "He completed the act in a perfunctory manner."] },
    { word: 'permeable', definition: 'allowing fluids or gases to pass or diffuse through', examples: ["The thin permeable skin allows moisture to flow into the animal rather than out of it.", "The cell membrane is permeable enough to flow necessary fluids in and out of it."] },
    { word: 'pervasive', definition: 'spreading or spread throughout', examples: ["The media’s pervasive coverage of the epidemic has most of the country living in fear.", "In many cities, police corruption is a pervasive issue that touches all communities."] },
    { word: 'phlegmatic', definition: 'showing little emotion', examples: ["The normally phlegmatic man could not help but yell when he won a gigantic lottery prize.", "Even though the clown tried very hard, he could not get the phlegmatic girl to laugh."] },
    { word: 'piety', definition: 'righteousness by virtue of being religiously devout', examples: ["They were drawn to the church not by piety but by curiosity.", "In this capacity his sincere piety and amiable character gained him great influence."] },
    { word: 'placate', definition: 'cause to be more favorably inclined', examples: ["He never attempts to placate his enemy.", "He smiled, trying to placate me."] },
    { word: 'plasticity', definition: 'the property of being physically malleable', examples: ["Nothing better shows the plasticity of her character than the ease with which she adapted herself to this sudden change.", "Bending the object into a new shape, the child was surprised by its plasticity."] },
    { word: 'plethora', definition: 'extreme excess', examples: ["The plethora of rules and regulations is both contradictory and confusing.", "A plethora of new operators will be allowed to enter the market."] },
    { word: 'plummet', definition: 'drop sharply', examples: ["For some inexplicable reason her spirits seemed to plummet earthwards.", "The rope snapped, causing the climber to plummet several hundred feet down the mountain."] },
    { word: 'pragmatic', definition: 'concerned with practical matters', examples: ["My mother is quite pragmatic in nature and never does anything without rationalizing it first.", "We need to adopt a more pragmatic approach."] },
    { word: 'precarious', definition: 'not secure; beset with difficulties', examples: ["It could be a financially precarious solution.", "He earned a precarious living as an artist."] },
    { word: 'precipitate', definition: 'bring about abruptly', examples: ["A slight mistake could precipitate a disaster.", "The rising level of unemployment is going to precipitate a huge crowd at the welfare office."] },
    { word: 'precursor', definition: 'something indicating the approach of something or someone', examples: ["As I looked up in the sky, I saw a large dark cloud, a precursor of an upcoming storm.", "All too often, high blood pressure is a precursor of heart disease."] },
    { word: 'presumptuous', definition: 'going beyond what is appropriate, permitted, or courteous', examples: ["It was presumptuous of him to take charge.", "It would be presumptuous of me to comment on the matter."] },
    { word: 'pristine', definition: 'immaculately clean and unused', examples: ["He wasn't about to blemish that pristine record.", "The car has been restored to pristine condition."] },
    { word: 'problematic', definition: 'making great mental demands', examples: ["Getting everyone there on time might prove problematic.", "The future of our business is problematic."] },
    { word: 'prodigal', definition: 'recklessly wasteful', examples: ["If you want to save money for college, you should stop your prodigal spending sprees.", "Even when the dictator saw his people dying of hunger, he refused to change his prodigal way of life."] },
    { word: 'propriety', definition: 'correct behavior', examples: ["The sensitive matter was handled with great propriety.", "She was careful always to behave with propriety."] },
    { word: 'proscribe', definition: 'command against', examples: ["In some cultures surgery is proscribed.", "Most states have laws that proscribe texting while driving."] },
    { word: 'pungent', definition: 'strong and sharp to the sense of taste', examples: ["The taste is bitter and disagreeably pungent.", "Her thoughts were interrupted by a pungent odor."] },
    { word: 'qualified', definition: 'meeting the proper standards and requirements for a task', examples: ["He qualified as a doctor last year.", "She is well qualified but has no relevant work experience."] },
    { word: 'quiescent', definition: 'being quiet or still or inactive', examples: ["Ever since the police department hired ten new officers, crime has been rather quiescent in our town.", "During the quiescent phase of the lab, we simply observe and note the growth of the cells."] },
    { word: 'rarefied', definition: 'of high moral or intellectual value', examples: ["Only a couple of audience members were not confused by the scientist’s rarefied concept.", "Getting a book published isn't the rarefied literary feat it once was."] },
    { word: 'refute', definition: 'overthrow by argument, evidence, or proof', examples: ["We can easily refute his argument.", "These data do not refute the law of demand."] },
    { word: 'relegate', definition: 'assign to a lower position', examples: ["Women tended to be relegated to typing and filing jobs.", "He has been relegated to the position of an assistant coach."] },
    { word: 'reproach', definition: 'express criticism towards', examples: ["She is quick to reproach anyone who doesn't live up to her own high standards.", "There was mild reproach in his tone."] },
    { word: 'resolution', definition: 'a decision to do something or to behave in a certain manner', examples: ["The memory gave her resolution.", "The resolution in his face was unmistakable."] },
    { word: 'reticent', definition: 'reluctant to draw attention to yourself', examples: ["She is so reticent about her achievements.", "Most of the students were reticent about answering questions."] },
    { word: 'reverent', definition: 'feeling or showing profound respect or veneration', examples: ["A reverent silence fell over the crowd.", "He was brave, reverent, and clean, though perhaps lacking in the trustworthiness department."] },
    { word: 'sage', definition: 'a mentor in spiritual and philosophical topics', examples: ["When I have questions about my courses, I often seek advice from my sage, my college mentor.", "My father was the sage who kept everyone in my family on a straight path by giving us guidance before it was even requested."] },
    { word: 'sanction', definition: 'official permission or approval', examples: ["The conference gave its official sanction to the change of policy.", "We received sanction to proceed with our plans."] },
    { word: 'saturate', definition: 'infuse or fill completely', examples: ["Water poured through the hole, saturating the carpet.", "Our culture is saturated with television and advertising."] },
    { word: 'secrete', definition: 'generate and separate from cells or bodily fluids', examples: ["The pores of your body secrete sweat.", "To keep skin moisturized, sebaceous glands secrete oil."] },
    { word: 'skeptic', definition: 'someone who habitually doubts accepted beliefs', examples: ["She is a skeptic about the dangers of global warming.", "I need to see more hard evidence to become less of a skeptic."] },
    { word: 'solicitous', definition: 'full of anxiety and concern', examples: ["He was very solicitous for her safe return.", "She was very solicitous for our welfare."] },
    { word: 'spectrum', definition: 'a broad range of related objects, values, or qualities', examples: ["This is a kind of atomic spectrum.", "Beyond the red end of the visible light spectrum is infrared."] },
    { word: 'sporadic', definition: 'recurring in scattered or unpredictable instances', examples: ["Her attendance at school was sporadic.", "There has been sporadic violence downtown."] },
    { word: 'stigma', definition: 'a symbol of disgrace or infamy', examples: ["There is a social stigma attached to single parenthood.", "There is no stigma to being made redundant."] },
    { word: 'substantiate', definition: 'establish or strengthen as with new evidence or facts', examples: ["We have evidence to substantiate the allegations against him.", "There is little scientific evidence to substantiate the claims."] },
    { word: 'supersede', definition: 'take the place or move into the position of', examples: ["In time, the features of the smartphone may supersede those of the personal computer.", "The federal court decision will supersede the decision of the lower court."] },
    { word: 'supposition', definition: 'the cognitive process of conjecturing', examples: ["His version of the events is pure supposition.", "The police are working on the supposition that he was murdered."] },
    { word: 'tacit', definition: 'implied by or inferred from actions or statements', examples: ["Although no words were spoken, our nods represented our tacit agreement to a cease fire.", "In my business, all that is needed for a tacit understanding is a handshake between men."] },
    { word: 'tangential', definition: 'of superficial relevance if any', examples: ["Too much time was spent discussing tangential issues.", "The matter you raise is rather tangential to this discussion."] },
    { word: 'tractable', definition: 'easily managed', examples: ["Gold and silver are tractable metals.", "This approach helps to make the issues more tractable."] },
    { word: 'transgression', definition: 'the violation of a law or a duty or moral principle', examples: ["The judge will decide the penalty for my transgression.", "When the banker stole funds from the vault, he made a huge transgression."] },
    { word: 'veracious', definition: 'habitually speaking the truth', examples: ["He will be veracious only so long as the consequences are not seriously injurious.", "After listening to all evidence, the jury found the veracious woman to be truthful and dismissed all charges."] },
    { word: 'verbose', definition: 'using or containing too many words', examples: ["His writing is difficult and often verbose.", "Legal writing is often unclear and verbose."] },
    { word: 'viable', definition: 'capable of life or normal growth and development', examples: ["The committee came forward with one viable solution.", "The government wants to encourage viable self-contained rural communities."] },
    { word: 'volatile', definition: 'liable to lead to sudden change or violence', examples: ["Food and fuel prices are very volatile in a war situation.", "Edwards was a dangerously volatile character."] },
    { word: 'warrant', definition: 'formal and explicit approval', examples: ["They issued a warrant for her arrest.", "A warrant is out for his arrest/against him."] },
    { word: 'wary', definition: 'marked by keen caution and watchful prudence', examples: ["The strange look in his eyes made me wary of accepting his offer.", "The police will need to keep a wary eye on this area of town."] },
    { word: 'whimsical', definition: 'determined by chance or impulse rather than by necessity', examples: ["The whimsical music made me feel like a little kid again.", "Much of his writing has a whimsical quality."] }
];

const academicWordList2Quiz: QuizQuestion[] = [
    { question: "What does 'inconsequential' mean?", options: ["Very important", "Difficult to understand", "Lacking worth or importance", "Happening in sequence"], correctAnswer: 2, explanation: "Something inconsequential is not important or significant." },
    { question: "If someone is 'indolent', they are...", options: ["Energetic", "Generous", "Clever", "Lazy"], correctAnswer: 3, explanation: "Indolent means wanting to avoid activity or exertion; lazy." },
    { question: "An 'innocuous' comment is one that is...", options: ["Harmful", "Offensive", "Harmless", "Witty"], correctAnswer: 2, explanation: "Innocuous means not harmful or offensive." },
    { question: "A 'laconic' reply is...", options: ["Long and detailed", "Rude and abrupt", "Brief and to the point", "Emotional and passionate"], correctAnswer: 2, explanation: "Laconic describes using very few words." },
    { question: "To 'mitigate' a problem means to...", options: ["Make it worse", "Ignore it", "Make it less severe", "Solve it completely"], correctAnswer: 2, explanation: "To mitigate means to make something bad less severe, serious, or painful." },
    { question: "A 'neophyte' in a subject is a...", options: ["Beginner", "Expert", "Teacher", "Critic"], correctAnswer: 0, explanation: "A neophyte is a person who is new to a subject, skill, or belief." },
    { question: "A 'perfunctory' action is done...", options: ["With great care and detail", "With enthusiasm", "With minimum effort or reflection", "With help from others"], correctAnswer: 2, explanation: "Perfunctory means carried out with a minimum of effort; hasty." },
    { question: "A 'pragmatic' approach is one that is...", options: ["Idealistic", "Complicated", "Theoretical", "Practical"], correctAnswer: 3, explanation: "Pragmatic means dealing with things sensibly and realistically in a way that is based on practical rather than theoretical considerations." },
    { question: "To 'refute' an argument is to...", options: ["Agree with it", "Repeat it", "Prove it to be wrong", "Simplify it"], correctAnswer: 2, explanation: "To refute an argument or statement is to prove that it is wrong or false." },
    { question: "A 'verbose' writer is someone who...", options: ["Uses too few words", "Uses too many words", "Writes about verbs", "Writes clearly"], correctAnswer: 1, explanation: "Verbose means using or expressed in more words than are needed." }
];

const AcademicWordList1Component = () => {
    const [translations, setTranslations] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(true);
    const hasFetched = useRef(false);

    useEffect(() => {
        const fetchAllTranslations = async () => {
            try {
                const newTranslations = await getBatchBengaliExplanations(academicWordList1Data);
                setTranslations(newTranslations);
            } catch (error) {
                console.error("Failed to fetch translations:", error);
            } finally {
                setIsLoading(false);
            }
        };

        if (!hasFetched.current) {
            hasFetched.current = true;
            fetchAllTranslations();
        }
    }, []);

    return (
        <div>
            <p>This list contains important words frequently used in academic texts. Understanding them is crucial for success in higher education.</p>
            {academicWordList1Data.map((item, index) => (
                <div key={index} className="word-entry">
                    <h3>{index + 1}. {item.word}</h3>
                    <p><strong>English Definition:</strong> {item.definition}</p>
                    <p><strong>বাংলা ব্যাখ্যা:</strong> {isLoading ? 'লোড হচ্ছে...' : (translations[item.word] || 'অনুবাদ পাওয়া যায়নি')}</p>
                    {item.examples && item.examples.length > 0 && (
                        <>
                            <p><strong>Examples:</strong></p>
                            <ul>
                                {item.examples.map((ex, i) => <li key={i}>{ex}</li>)}
                            </ul>
                        </>
                    )}
                </div>
            ))}
            {!isLoading && <Quiz questions={academicWordList1Quiz} />}
        </div>
    );
};

const AcademicWordList2Component = () => {
    const [translations, setTranslations] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(true);
    const hasFetched = useRef(false);

    useEffect(() => {
        const fetchAllTranslations = async () => {
            try {
                const newTranslations = await getBatchBengaliExplanations(academicWordList2Data);
                setTranslations(newTranslations);
            } catch (error) {
                console.error("Failed to fetch translations:", error);
            } finally {
                setIsLoading(false);
            }
        };

        if (!hasFetched.current) {
            hasFetched.current = true;
            fetchAllTranslations();
        }
    }, []);

    return (
        <div>
            <p>This is the second list of important words frequently used in academic texts. Mastering these will further enhance your reading comprehension and writing skills.</p>
            {academicWordList2Data.map((item, index) => (
                <div key={index} className="word-entry">
                    <h3>{index + 1}. {item.word}</h3>
                    <p><strong>Definition:</strong> {item.definition}</p>
                    <p><strong>বাংলা ব্যাখ্যা:</strong> {isLoading ? 'লোড হচ্ছে...' : (translations[item.word] || 'অনুবাদ পাওয়া যায়নি')}</p>
                    {item.examples && (
                        <>
                            <p><strong>Example(s):</strong></p>
                            <ul>
                                {item.examples.map((ex, i) => <li key={i}>{ex}</li>)}
                            </ul>
                        </>
                    )}
                </div>
            ))}
            {!isLoading && <Quiz questions={academicWordList2Quiz} />}
        </div>
    );
};


const ModifiersComponent = () => (
    <div>
        <p>In English grammar, a modifier is a word, phrase, or clause that functions as an adjective or adverb to provide additional information about another word or word group (called the head). A modifier is also known as an <Translatable>adjunct</Translatable>.</p>
        <div className="example-box">
            <p><em>He is a cute baby.</em></p>
            <p>In this sentence, “cute” is an adjective modifying the noun, “baby.” The adjective “cute” is a modifier. “Cute” modifies the type of baby.</p>
        </div>

        <h3>Dangling Modifier</h3>
        <p>A dangling modifier is a word or phrase that modifies a word not clearly stated in the sentence. A modifier describes, clarifies, or gives more detail about a concept.</p>
        <div className="example-box">
            <p><strong>Correct:</strong> <em>Having finished the assignment, Jill turned on the TV.</em></p>
            <p>"Having finished" states an action, and the doer of that action is logically the subject of the main clause, Jill. This sentence is correct.</p>
            <p><strong>Incorrect (Dangling):</strong> <em>Having finished the assignment, the TV was turned on.</em></p>
            <p>Here, the doer of the action "Having finished" is not the TV set. Since the doer is not clearly stated, the phrase is a dangling modifier.</p>
        </div>

        <h4>Strategies for revising dangling modifiers:</h4>
        <ol>
            <li><strong>Name the appropriate doer of the action as the subject of the main clause:</strong>
                <p><em>Incorrect:</em> Having arrived late for practice, a written excuse was needed.<br/>
                <em>Revised:</em> Having arrived late for practice, <strong>the team captain</strong> needed a written excuse.</p>
            </li>
            <li><strong>Change the phrase that dangles into a complete introductory clause by naming the doer of the action in that clause:</strong>
                <p><em>Incorrect:</em> Without knowing his name, it was difficult to introduce him.<br/>
                <em>Revised:</em> <strong>Because Maria did not know his name,</strong> it was difficult to introduce him.</p>
            </li>
            <li><strong>Combine the phrase and main clause into one:</strong>
                <p><em>Incorrect:</em> To improve his results, the experiment was done again.<br/>
                <em>Revised:</em> <strong>He improved his results by doing the experiment again.</strong></p>
            </li>
        </ol>

        <h3>Misplaced Modifier</h3>
        <p>Modifiers are words, phrases, or clauses that add description to sentences. Typically, you will find a modifier snuggled right next to—either in front of or behind—the word it logically describes. When a modifier is placed too far away from the word it should describe, it is a misplaced modifier.</p>
        <div className="example-box">
             <p><em>Incorrect:</em> Raymond wore his one collared shirt to the job interview, which was unfortunately stained with yellow mustard.</p>
             <p>The clause 'which was unfortunately stained with yellow mustard' is describing 'interview', but an interview can't get stained. It should describe the shirt.</p>
             <p><em>Correct:</em> Raymond wore his one collared shirt, <strong>which was unfortunately stained with yellow mustard</strong>, to the job interview.</p>
        </div>
        
        <Quiz questions={modifierQuiz} />
        
        <Exercise solution={<>
            <p>Rewritten sentences will vary. Here are some possible corrections:</p>
            <ol>
                <li>The man <strong>in the blue sweater</strong> was stopped for speeding.</li>
                <li>I saw <strong>almost</strong> the whole movie, but I fell asleep around midnight.</li>
                <li><strong>Running out the door,</strong> Joey promised to mow the lawn.</li>
                <li>The initials of the lovers were carved on the tree. (Correct)</li>
                <li><strong>Only</strong> two parking spaces are left in the lot.</li>
                <li>The doctor told him to take a pill <strong>every four hours</strong>.</li>
            </ol>
        </>}>
            <h4>Exercise II: Correct Misplaced Modifiers</h4>
            <p>The following sentences may contain misplaced modifiers. Rewrite them correctly. Some may be correct.</p>
            <ol>
                <li>The man was stopped for speeding in the blue sweater.</li>
                <li>I almost saw the whole movie, but I fell asleep around midnight.</li>
                <li>Joey promised to mow the lawn running out the door.</li>
                <li>The initials were those of the lovers carved on the tree.</li>
                <li>There are only two parking spaces left in the lot.</li>
                <li>Every four hours the doctor told him to take a pill.</li>
            </ol>
        </Exercise>
    </div>
);

const ParallelismComponent = () => (
    <div>
        <p>Parallel structure means using the same pattern of words to show that two or more ideas have the same level of importance. This can happen at the word, phrase, or clause level. The usual way to join parallel structures is with the use of coordinating conjunctions such as "and" or "or."</p>
        
        <h3>Words and Phrases</h3>
        <p>When you have a series of items, ensure they are in the same grammatical form.</p>
        <div className="example-box">
            <p><strong>With the -ing form (gerund):</strong></p>
            <p><em>Parallel:</em> Mary likes hiking, swimming, and bicycling.</p>
            <p><strong>With infinitive phrases:</strong></p>
            <p><em>Parallel:</em> Mary likes to hike, to swim, and to ride a bicycle. OR Mary likes to hike, swim, and ride a bicycle.</p>
            <p><strong>Do not mix forms:</strong></p>
            <p><em>Not Parallel:</em> Mary likes hiking, swimming, and to ride a bicycle.</p>
            <p><em>Corrected:</em> Mary likes hiking, swimming, and <strong>riding</strong> a bicycle.</p>
        </div>

        <h3>Clauses</h3>
        <p>A parallel structure that begins with clauses must keep on with clauses. Changing to another pattern will break the parallelism.</p>
        <div className="example-box">
            <p><em>Not Parallel:</em> The coach told the players that they should get a lot of sleep, that they should not eat too much, and to do some warm-up exercises before the game.</p>
            <p><em>Parallel:</em> The coach told the players that they should get a lot of sleep, that they should not eat too much, and <strong>that they should do</strong> some warm-up exercises before the game.</p>
        </div>
        
        <h3>Lists after a Colon</h3>
        <p>Be sure to keep all the elements in a list in the same form.</p>
         <div className="example-box">
            <p><em>Not Parallel:</em> The dictionary can be used to find these: word meanings, pronunciations, correct spellings, and looking up irregular verbs.</p>
            <p><em>Parallel:</em> The dictionary can be used to find these: word meanings, pronunciations, correct spellings, and <strong>irregular verbs</strong>.</p>
        </div>

        <h3>Correlative Conjunctions</h3>
        <p>In the case of correlative conjunctions (not only...but also; both...and; neither...nor; either...or), the grammatical form of the first construction should be parallel in the second construction.</p>
        <div className="example-box">
            <p><em>Not Parallel:</em> She is either exaggerating or she is telling the truth.</p>
            <p><em>Parallel:</em> She is <strong>either exaggerating or telling</strong> the truth.</p>
        </div>
        
        <Quiz questions={parallelismQuiz} />

        <Exercise solution={<>
            <p>Possible corrections:</p>
            <ol>
                <li>Linda gets her daily exercise by walking her dog, riding her bike, and cleaning her house.</li>
                <li>Would you prefer the graceful owl, the pesky rat, or the sneaky cat as your pet?</li>
                <li>The difference between rural and country living is the height of the buildings and the size of the population.</li>
                <li>Stress makes it difficult to exercise regularly, to have stable relationships, and to eat healthy food.</li>
                <li>The Writing Center can help you improve your writing skills, gain independence, and complete your assignments confidently.</li>
            </ol>
        </>}>
            <h4>Exercise I: Correcting Faulty Parallelism</h4>
            <p>Correct the faulty parallelism in the following sentences to make them clear and concise.</p>
            <ol>
                <li>Linda gets her daily exercise by walking her dog, going for a bike ride, and cleaning.</li>
                <li>Would you prefer the graceful owl, rats, or a sneaky cat as your pet?</li>
                <li>The difference between rural and country living is the height of the buildings and the population.</li>
                <li>Stress makes it difficult to exercise regularly, have relationships that are stable, and be eating food with benefits to one’s health.</li>
                <li>The Writing Center can help your writing skills, to gain independence, and confidently completing your assignments.</li>
            </ol>
        </Exercise>
    </div>
);


const chapters = [
    {
        id: 'home',
        title: 'Welcome to ENG101',
        category: 'Start Here',
        component: () => (
            <div>
                <p>Welcome to the digital version of ENG101: Basic English Course Materials.</p>
                <p>This interactive coursebook is designed to help you master the fundamentals of English reading and writing. Use the navigation panel on the left to jump to any topic. You'll find the complete course text, along with interactive exercises, quizzes, and even Bengali translations for challenging words.</p>
                <p>Select a topic from the sidebar to begin your learning journey!</p>
            </div>
        )
    },
    {
        id: 'reading-comp',
        title: 'Reading Comprehension',
        category: 'Mid Term Materials',
        component: () => (
            <div>
                <p>Reading comprehension is the ability to process text, understand its meaning, and to integrate with what the reader already knows. It involves active and purposeful reading to extract information and draw conclusions.</p>
                
                <h3>Passage 1: Life in Deserts</h3>
                <div className="passage">
                    <p>As what geographers have estimated, about twenty percent of the earth's surface is occupied by deserts. A majority of us view deserts as one unique kind of landscape -- areas with little or no rainfall.</p>
                    <p>In actual fact, there are differences between the deserts in varying degrees. While it is common for <Translatable>laymen</Translatable> like us to see deserts as rocky or covered with pebbles, there are some where large sand dunes inhabit. Despite the fact that rainfall is minimal, temperatures do change in deserts, ranging from seasonal ones to daily changes where extreme hotness and coldness are experienced in the day and night.</p>
                    <p><Translatable>Adverse</Translatable> conditions in the deserts, especially the lack of water, have discouraged many living things from inhabiting these landscapes. Nevertheless, there are exceptionally surviving ones which through their superb tactics, have managed to live through and are still going strong. One such kind is the specialist annual plants which overcome seasonal temperature changes with their extremely short, active life cycles. In events of sudden rain, the plant seeds pullulate and grow very quickly to make full use of the rain water. Their flowers bloom and set seeds that ripen <Translatable>promptly</Translatable> in the hot sun too. Once the water runs dry, the mother plant dies, leaving behind the drought-resistant seeds, waiting patiently for the next rainy season to arrive.</p>
                    <p>Besides plants, there are also animals with <Translatable>divergent</Translatable> surviving tactics in deserts too. For instance, Skinks ( desert lizards ) metabolize stored fats in their bulbous tails, producing water to supplement their needs, just like what camels do with the stored food in their humps during long journeys through deserts. Antelopes like the addax, have very low water needs and hence are able to <Translatable>endure</Translatable> the conditions in deserts, extracting moisture from the food they eat.</p>
                    <p>Finally, there are the Sandgrouses (desert birds) which do not have special features to overcome the drought-like nature in deserts. To survive in these hot, dry deserts, they need to spend a large part of their time flying in search of waterholes. The truth is deserts are full of countless unique, resilient life forms.</p>
                </div>

                <Exercise solution={<p><strong>1. Choose the best answer:</strong><br/><strong>a)</strong> i) commoners, <strong>b)</strong> iv) unpleasant, <strong>c)</strong> iii) different, <strong>d)</strong> iv) pensiveness, <strong>e)</strong> ii) intolerant<br/><strong>2. Short Answers:</strong><br/>I. General people think of deserts as rocky or pebble-covered areas with little to no rain.<br/>II. Deserts experience extreme temperature changes, both seasonally and daily (hot days, cold nights).<br/>III. Desert plants multiply quickly after sudden rain, using the water to grow, bloom, and set drought-resistant seeds before drying up.<br/>IV. Desert lizards metabolize stored fat in their tails to produce water.<br/>V. Sandgrouses spend most of their daytime flying in search of waterholes to survive.</p>}>
                    <h4>Exercise Questions for Passage 1</h4>
                    <p><strong>1. Choose the best answer.</strong></p>
                    <ul>
                        <li>a) What is the synonym for ‘laymen’: i) commoners / ii) experts/ iii) professionals/ iv) specialists</li>
                        <li>b) Which is the synonym for ‘adverse’: i) favorable / ii) neutral/ iii) mild/ iv) unpleasant</li>
                        <li>c) Which is the synonym for ‘divergent’: i) general / ii)similar /iii) different /iv) analogous</li>
                        <li>d) What is the antonym for ‘promptly’: i)punctually /ii) rapidly / iii) quickly/ iv) pensiveness</li>
                        <li>e) What is the antonym for ‘endure’: i) bear /ii) intolerant /iii) suffer /iv) abide</li>
                    </ul>
                    <p><strong>2. Answer the questions below.</strong></p>
                    <ol type="I">
                        <li>How do general people with no proper science knowledge think of deserts?</li>
                        <li>Describe two features of deserts’ weather condition.</li>
                        <li>How desert plants multiply in number?</li>
                        <li>How do desert lizards survive in scarcity of water?</li>
                        <li>What Sandgrouses must do during most of their daytime to find water?</li>
                    </ol>
                </Exercise>
                <Quiz questions={readingPassage1Quiz} />
                
                <h3>Passage 2: Are Literate Women Better Mothers?</h3>
                <div className="passage">
                  <p>Children in developing countries are healthier and more likely to survive past the age of five when their mothers can read and write. Experts in public health accepted this idea decades ago, but until now no one has been able to show that a woman's ability to read in itself improves her children’s chances of survival.</p>
                  <p>Most <Translatable>literate</Translatable> women learnt to read in primary school, and the fact that a woman has had an education may simply indicate her family’s wealth or that it values its children more highly. Now a long-term study carried out in Nicaragua has <Translatable>eliminated</Translatable> these factors by showing that teaching reading to poor adult women, who would otherwise have remained illiterate, has a direct effect on their children’s health and survival.</p>
                  <p>In 1979, the government of Nicaragua established a number of social programmes, including a National Literacy <Translatable>Crusade</Translatable> (NLC). By 1985, about 300,000 illiterate adults from all over the country, many of whom had never attended primary school, had learnt how to read, write, and use numbers.</p>
                  <p>During this period, researchers interviewed nearly 3,000 women, some of whom had learnt to read as children, some during the literacy crusade and some who had never learnt at all. The women were asked how many children they had given birth to and how many of them had died in <Translatable>infancy</Translatable>. The research teams also examined the surviving children to find out how well-<Translatable>nourished</Translatable> they were.</p>
                  <p>The Investigators' findings were striking. In the late 1970s, the infant mortality rate for the children of illiterate mothers was around 110 deaths per thousand live births. For women educated in primary school, however, the infant mortality rate was significantly lower, at 80 per thousand.</p>
                  <p>In 1985, after the NLC had ended, the infant mortality figures for those who remained illiterate and for those educated in primary school remained more or less unchanged. For those women who learnt to read through the campaign, the infant mortality rate was 84 per thousand, an impressive 21 points lower than for those women who were still illiterate. The children of the newly-literate mothers were also better nourished than those of women who could not read.</p>
                </div>
                <Exercise solution={<>
                    <p><strong>1.1 Synonyms:</strong><br/>
                    Literate: (ii) educated<br/>
                    Eliminated: (iv) proved (in the context of eliminating factors)<br/>
                    Crusade: (i) campaign<br/>
                    Infancy: (iv) childhood<br/>
                    Nourished: (iv) nurtured</p>
                    <p><strong>1.2 Short Answers:</strong><br/>
                    a. Common indications are family wealth or a family that values its children highly.<br/>
                    b. It took 6 years (from 1979 to 1985) for the NLC to literate nearly 3 lac adults.<br/>
                    c. The prime target attendees were illiterate adults, many of whom had never attended primary school.<br/>
                    d. In the late 1970s, the infant mortality rate for mothers educated in their early ages was 80 per thousand.<br/>
                    e. The infant mortality rate for children of women who learned to read through the NLC dropped to 84 per thousand, which was significantly lower than that for women who remained illiterate (around 110 per thousand).</p>
                </>}>
                    <h4>Exercise Questions for Passage 2</h4>
                    <p><strong>1.1. Pick up the closest synonym of each of the underlined words taken from the passage:</strong></p>
                    <ul>
                        <li>Literate: (i) practiced (ii) educated (iii) measured (iv) schooled</li>
                        <li>Eliminated: (i) lightened (ii) evaluated (iii) invalidated (iv) proved</li>
                        <li>Crusade: (i) campaign (ii) war (iii) struggle (iv) period</li>
                        <li>Infancy: (i) infection (ii) teenage (iii) apathy (iv) childhood</li>
                        <li>Nourished: (i) polished (ii) grown (iii) behaved (iv) nurtured</li>
                    </ul>
                    <p><strong>1.2. Answer the questions in complete sentence/s:</strong></p>
                    <ol type="a">
                        <li>What are the common indications of the fact that a woman is educated?</li>
                        <li>In how many years the NLC in Nicaragua could literate nearly 3 lac adults?</li>
                        <li>Who were the prime target attendees of NLC in Nicaragua?</li>
                        <li>In the late 1970s, what was the infant mortality rate for mothers educated in their early ages?</li>
                        <li>After the end of NLC, what difference was found in women who learnt to read through NLC?</li>
                    </ol>
                </Exercise>
                 <Quiz questions={readingPassage2Quiz} />

                <h3>Passage 3: Ecosystem</h3>
                 <div className="passage">
                    <p>The concept of the ecosystem has evolved since its origin. The term, coined in the 1930s, belongs to British botanists Roy Clapham and Sir Arthur Tansley. An ecosystem is a community of living organisms in <Translatable>conjunction</Translatable> with the nonliving components of their environment, interacting as a system. Non-living things that support life in an ecosystem are light, air, soil and water. Living things are the plants and animals, called organisms, which use those resources.</p>
                    <p>Ecosystems are controlled by external and internal factors. These conditions <Translatable>determine</Translatable> what kinds of living things will be able to <Translatable>thrive</Translatable> there. Organisms can only thrive where their needs are being met. One ecosystem that allows many different kinds of organisms to thrive is a temperate zone. It is an area where the conditions never become too hot or too cold.</p>
                    <p>All the living things in an ecosystem are called a <Translatable>community</Translatable>. All of one specific kind of <Translatable>organism</Translatable> living in a community is called a population. All living organisms perform certain life processes. They take in nutrients, use energy to grow, release waste, react to their environment, and reproduce.</p>
                </div>
                <Exercise solution={<>
                    <p><strong>1. Correct Answer:</strong><br/>
                    a) iii) regular<br/>
                    b) i) decide<br/>
                    c) ii) grow<br/>
                    d) iii) society<br/>
                    e) iii) life form</p>
                    <p><strong>2. Short Answers:</strong><br/>
                    a) An ecosystem sustains by the interaction between living organisms and the nonliving components of their environment (light, air, soil, water).<br/>
                    b) The overall organization is controlled by external factors like climate and internal factors created by the organisms themselves.<br/>
                    c) A temperate zone supports many organisms because its conditions never become too hot or too cold.<br/>
                    d) A population is all of one specific kind of organism living in a community.<br/>
                    e) Three life processes are: taking in nutrients, using energy to grow and develop, and reproducing.</p>
                </>}>
                    <h4>Exercise Questions for Passage 3</h4>
                    <p><strong>1. Choose the correct answer.</strong></p>
                    <ul>
                        <li>a) As used in the first paragraph, the word <strong>conjunction</strong> does not mean- i) combination ii) union iii) regular</li>
                        <li>b) The word <strong>determine</strong> in the second paragraph means - i) decide ii) detrimental iii) destruct</li>
                        <li>c) The word <strong>thrive</strong> in the second paragraph means- i) decline ii) grow iii) wither</li>
                        <li>d) The word <strong>community</strong> in the third paragraph does not mean- i) population ii) organisms iii) society</li>
                        <li>e) The word <strong>organism</strong> in the fourth paragraph means- i) human being ii) organic iii) life form</li>
                    </ul>
                    <p><strong>2. Answer the following questions:</strong></p>
                    <ol type="a">
                        <li>How does an ecosystem sustain?</li>
                        <li>How is the overall organization of an ecosystem controlled?</li>
                        <li>Why does a temperate zone support many varieties of organisms?</li>
                        <li>What does population mean in a community?</li>
                        <li>What are three of the life processes that living organisms do?</li>
                    </ol>
                </Exercise>
                <Quiz questions={readingPassage3Quiz} />

                 <h3>Passage 4: Facebook Addiction Disorder</h3>
                 <div className="passage">
                    <p>Facebook is one of the trendiest social networking websites on the planet. Created by Harvard genius Mark Zuckerberg in 2004, it started out as a campus thing but progressively became a worldwide source of communication and entertainment. Many teens have admitted that they are <Translatable>unquestionably</Translatable> addicted to Facebook. This Facebook fever is so strong that even educated business people to <Translatable>intrigued</Translatable> grandparents has joined the phenomenon.</p>
                    <p>No doubt Facebook is a stroke of genius but excess of everything is bad. Facebook is taking over the world and that is no <Translatable>exaggeration</Translatable>. That can easily be seen by the fact that people spend more time on Facebook than actually being involved in any other activity. This is called F.A.D: Facebook Addiction Disorder.</p>
                    <p>A person suffering from F.A.D spends all the time on his computer checking his notifications, messages and friend requests after every 5 minutes. Sometimes he becomes <Translatable>fretful</Translatable> just because he has not checked his account in an over an hour. That person withdraws himself from normal activities like hanging out with friends, helping around the house, going out on weekends, and <Translatable>eschews</Translatable> the rest of the world. For him Facebook is his new world.</p>
                    <p>Curing it is not easy unless we have the will power to do it. Like all other addictions, F.A.D cannot be cured overnight but if we take a healthy look at our lifestyles then we might be able to tell what went off beam with us. A balanced life is a healthy life, now it is up to us how we want to live it.</p>
                </div>
                 <Exercise solution={<>
                    <p><strong>1. Correct Answer:</strong><br/>
                    a) iii) deliberately avoiding something<br/>
                    b) i) without any doubt<br/>
                    c) i) relaxed<br/>
                    d) iii) dramatizing something excessively<br/>
                    e) i) not excited (Note: The PDF seems to have a mistake here, as 'intrigued' means 'aroused the curiosity or interest of'. The provided 'correct' answer 'not excited' is an antonym. Based on context, the grandparents became interested.)</p>
                    <p><strong>2. Short Answers:</strong><br/>
                    a) Mark Zuckerberg created Facebook in 2004.<br/>
                    b) It allows them to stay connected to friends and family.<br/>
                    c) Symptoms include constantly checking notifications, becoming fretful when unable to check, and withdrawing from normal activities.<br/>
                    d) Yes, the passage claims it is harmful because it affects grades, homework, and life by causing withdrawal from the real world.<br/>
                    e) The passage suggests dealing with it requires will power and taking a healthy look at one's lifestyle.</p>
                </>}>
                    <h4>Exercise Questions for Passage 4</h4>
                    <p><strong>1. Choose the correct answer.</strong></p>
                    <ul>
                        <li>a) The word <strong>eschew</strong> used in the fourth paragraph means- i) being interested ii) noticing something iii) deliberately avoiding something iv) taking care</li>
                        <li>b) The word <strong>unquestionably</strong> used in the first paragraph means- i) without any doubt ii) with explanation iii) without logic iv) with a scope of argument</li>
                        <li>c) The word <strong>fretful</strong> in third paragraph does not mean- i) relaxed ii) irritated iii) uneasy iv) distressed</li>
                        <li>d) The word <strong>exaggeration</strong> in the second paragraph is related to the idea of- i) simplifying something ii) understanding something iii) dramatizing something excessively iv) reacting to something</li>
                        <li>e) The word <strong>intrigued</strong> in the first paragraph means- i) not excited ii) enthusiastic iii)uninterested iv) bored</li>
                    </ul>
                     <p><strong>2. Answer the following questions:</strong></p>
                     <ol type="a">
                         <li>When did Zuckerburg create Facebook?</li>
                         <li>Why social networking is everything for the youth of the 21st century?</li>
                         <li>What are the symptoms of a person suffering from Facebook Addiction Disorder (F.A.D)?</li>
                         <li>Do you think Facebook addiction is harmful like any other addiction? Give reason for your answer.</li>
                         <li>How would you deal with Facebook addiction in your life?</li>
                     </ol>
                </Exercise>
                <Quiz questions={readingPassage4Quiz} />

                 <h3>Passage 5: A Successful Formula</h3>
                <div className="passage">
                    <p>Vygotsky, a Soviet educational psychologist, describes learning as a social process. According to this concept, learning takes place first at the social level through interactions with others. Another aspect of his theory is the idea that the learners are mentally prepared to a certain level and they require support from a teacher or more experienced peers in order to fully develop.</p>
                    <p>Teachers need to plan activities using cooperative learning so that learners can be meaningfully engaged. Student engagement is the fundamental component of successful academic achievement. It should be the goal of a teacher to create a <Translatable>congenial</Translatable> classroom environment where students have the freedom to contribute and debate their ideas. If teachers are highly engaging and set clear expectations, students will feel as if they belong in the classroom.</p>
                    <p>For a highly functional classroom, high-quality peer support is also important. Two heads are always better than one. When students have the opportunity to interact with each other and share learning experiences, they don't rely on rote learning.</p>
                    <p>However, it is not an easy task to bridge practical classroom application with <Translatable>pedagogical</Translatable> theory. It requires skill to engage students with a variety of activities in order to develop their abilities in critical thinking, quantitative reasoning, problem-solving and communication. The institutions should offer good quality and sustainable Continuous Professional Development (CPD) programmes. The basic principle behind this is that a good teacher should never stop being a learner.</p>
                </div>
                 <Exercise solution={<>
                    <p><strong>1. Short Answers:</strong><br/>
                    a) Learning takes place at the social level through interactions with others.<br/>
                    b) Cooperative learning is necessary so that learners can be meaningfully engaged and strengthen interpersonal skills.<br/>
                    c) It's important to create a congenial classroom so students feel free to contribute, debate, and participate in activities.<br/>
                    d) Benefits of teamwork include combining ideas, giving and receiving feedback, developing deeper understanding, and not relying on rote learning.<br/>
                    e) They are not scared of challenges and are skilled in engaging students to develop abilities like critical thinking and problem-solving.</p>
                     <p><strong>2. Synonyms:</strong><br/>
                     a. conversation: interaction<br/>
                     b. pleasant: congenial<br/>
                     c. related to teaching: pedagogical<br/>
                     d. suggestions: implications<br/>
                     e. new idea: innovation</p>
                </>}>
                     <h4>Exercise Questions for Passage 5</h4>
                     <p><strong>1. Answer the questions in a complete sentence</strong></p>
                     <ol type="a">
                         <li>How does learning take place at the social level?</li>
                         <li>Why is cooperative learning necessary?</li>
                         <li>Why is it important to create a congenial classroom?</li>
                         <li>What are the benefits of team work?</li>
                         <li>What are the characteristics of experienced faculty members?</li>
                     </ol>
                     <p><strong>2. From the passage, find out the synonyms of the words</strong></p>
                     <p>a. conversation b. pleasant c. related to teaching d. suggestions e. new idea</p>
                </Exercise>
                <Quiz questions={readingPassage5Quiz} />

                {/* Continue with remaining passages */}

                 <h3>Passage 6: The Changing Global Diet</h3>
                 <div className="passage">
                    <p>For several reasons, many people choose fast food. First, it is quick and convenient. Second, it is cheaper than special home-cooked meals or formal restaurant dinners. And third, it is <Translatable>identical</Translatable> in every eating place with the same company name. The main reason others dislike it is its low nutritional value. In <Translatable>contrast</Translatable>, most types of fast food have a lot of fat, cholesterol, sugar, or salt in them. Possibly, these substances can cause or increase health disorders.</p>
                    <p>Some people believe food should be perfectly fresh and "natural." They don't believe convenience foods--canned, frozen, or packaged--are very nutritious either. On the other hand, these quick and easy kinds of worldwide <Translatable>nourishment</Translatable> are generally getting better and more healthful. For instance, many fast-food restaurants now have salad bars and put vegetable items on their menus. And nutrition bars are becoming more widely available.</p>
                    <p>Of course, human beings around the world don't always eat in fast-food places. Many families prepare good meals at home. Cooking customs, eating habits, and food preferences all over the world are becoming more healthful. In these and other ways, the global diet is changing.</p>
                </div>
                 <Exercise solution={<>
                     <p><strong>1. Short Answers:</strong><br/>
                     (a) It is quick, cheap, and identical everywhere.<br/>
                     (b) Because of its low nutritional value (low in fiber, vitamins, minerals and high in fat, cholesterol, sugar, salt).<br/>
                     (c) Protein, carbohydrates, and fats.</p>
                     <p><strong>2. Correct Meaning:</strong><br/>
                     i) Identical = (ii) similar<br/>
                     ii) Convenience = (ii) suitability<br/>
                     iii) In contrast = (i) as opposed with<br/>
                     iv) Nourishment = (iii) healthfulness</p>
                 </>}>
                    <h4>Exercise Questions for Passage 6</h4>
                    <p><strong>1. Answer to the following short questions from the text:</strong></p>
                    <ol type="a">
                        <li>What are the three reasons for people to eat fast food?</li>
                        <li>Why some people do not like fast food?</li>
                        <li>What are the most common and important food elements mentioned in the text?</li>
                    </ol>
                    <p><strong>2. Choose the correct meaning of the following vocabulary:</strong></p>
                    <ul>
                        <li>i) Identical = (i) unknown (ii) similar (iii) known (iv) familiar</li>
                        <li>ii) Convenience = (i) usefulness (ii) suitability (iii) usability (iv) inconvenient</li>
                        <li>iii) In contrast = (i) as opposed with (ii) similar to (iii) akin to (iv) afraid of</li>
                        <li>iv) Nourishment = (i) unhealthiness (ii) state of healthy (iii) healthfulness (iv) unhealthy</li>
                    </ul>
                </Exercise>
                <Quiz questions={readingPassage6Quiz} />

                 <h3>Passage 7: Galileo</h3>
                 <div className="passage">
                    <p>Galileo Galilei was born in the year 1564 in the town of Pisa, Italy. His father wanted him to be a doctor, but Galileo was bored with school <Translatable>except</Translatable> for math. Because math was the one subject where he was doing well, the court mathematician offered to tutor him privately. Galileo’s father was <Translatable>disappointed</Translatable>, but he agreed.</p>
                    <p>As he needed to earn money, Galileo began experimenting with different things. He had already experimented with pendulums, thermometers, and magnets. When he heard that a Dutch inventor had invented something called a spyglass, but was keeping it a secret, Galileo decided to work on one of his own. Within 24 hours, he had invented a telescope that could <Translatable>magnify</Translatable> things to make them <Translatable>appear</Translatable> ten times larger than real life. One night, he pointed his telescope toward the sky, and made his first of many space observations: the moon was not smooth, like everyone thought. The moon was covered in bumps and <Translatable>craters</Translatable>.</p>
                    <p>As technology has improved, first Galileo, and then many others, have made improvements on the telescope, the wonderful device that allows us to see from a distance.</p>
                </div>
                 <Exercise solution={<>
                     <p><strong>1. Short Answers:</strong><br/>
                     a) Galileo was born in Pisa, Italy.<br/>
                     b) His favorite subject was math.<br/>
                     c) His first successful invention mentioned was a compass-like device to measure plots of land.<br/>
                     d) Other inventions included pendulums, thermometers, magnets, and the telescope.<br/>
                     e) The telescope's features are that it can magnify things to make them appear larger than real life, allowing us to see from a distance.</p>
                     <p><strong>2. Best Answer:</strong><br/>
                     a) The word ‘except’ means- i) apart from<br/>
                     b) The word ‘craters’ is the synonym of - i) holes<br/>

                     c) The word ‘magnify’ means - iii) expand<br/>
                     d) The word ‘appear’ is the antonym of - i) conceal<br/>
                     e) The word ‘disappointed’ does not mean- i) comforted</p>
                 </>}>
                    <h4>Exercise Questions for Passage 7</h4>
                    <p><strong>1. Answer to the following short questions from the text:</strong></p>
                    <ol type="a">
                        <li>Where was Galileo born?</li>
                        <li>What was his favorite subject in school?</li>
                        <li>What was Galileo’s first invention?</li>
                        <li>What were other inventions of Galileo?</li>
                        <li>What are the features of a telescope?</li>
                    </ol>
                    <p><strong>2. Choose the best answer from the alternatives:</strong></p>
                     <ul>
                        <li>a) The word ‘except’ in the passage means- i) apart from, ii) included, iii) incorporated.</li>
                        <li>b) The word ‘craters’ is the synonym of - i) holes, ii) solid, iii) compact.</li>
                        <li>c) The word ‘magnify’ in the passage means - i) lessen, ii) reduce, iii) expand.</li>
                        <li>d) The word ‘appear’ is the antonym of - i) conceal, ii) show up, iii) occur.</li>
                        <li>e) The word ‘disappointed’ does not mean- i) comforted; ii) upset; iii) frustrated.</li>
                    </ul>
                </Exercise>
                <Quiz questions={readingPassage7Quiz} />

                 <h3>Passage 8: The Mother’s Day</h3>
                <div className="passage">
                    <p>The idea of Mother’s Day is a very old idea, dating back to the ancient Egyptians and Greeks. Later, English Christians <Translatable>expanded</Translatable> the celebration to honor all mothers. This English holiday was called “Mothering Sunday.”</p>
                    <p>During the U.S. Civil War, mothers on both sides of the war lost sons. <Translatable>Grieving</Translatable> mothers from both sides had meetings. In 1868, Ann Reeves Jarvis started a committee to establish a “Mothers’ Friendship Day”. Julia Ward Howe also declared the first official Mother’s Day in 1870 and held an anti–war observance. She <Translatable>funded</Translatable> this observance with her own money for several years.</p>
                    <p>In 1914, the U.S. Congress passed a law which <Translatable>designated</Translatable> the second Sunday in May as Mother’s Day. Now the day has become <Translatable>commercialized</Translatable>, with companies launching women’s products and restaurants advertising heavily.</p>
                </div>
                 <Exercise solution={<>
                     <p><strong>1. Appropriate Option:</strong><br/>
                     a) (ii) Sufficient<br/>
                     b) (iii) Mourn<br/>
                     c) (i) Grant<br/>
                     d) (ii) Regretted<br/>
                     e) (iv) Money-oriented</p>
                     <p><strong>2. Short Answers:</strong><br/>
                     a) The early name was "Mothering Sunday."<br/>
                     b) She started a committee to help families get back together and established "Mothers' Friendship Day."<br/>
                     c) Julia Ward Howe declared the first official Mother's Day as an anti-war observance.<br/>
                     d) It was officially started in 1914 in the U.S. and is now celebrated on the same day in many other countries.<br/>
                     e) Yes, one can agree it has become commercialized because companies heavily advertise and launch products specifically for the day, shifting the focus to buying gifts.</p>
                 </>}>
                    <h4>Exercise Questions for Passage 8</h4>
                    <p><strong>1. Choose the most appropriate option according to the reading passage:</strong></p>
                     <ul>
                        <li>a. The word <strong>Expand</strong> does not refer to (i)Develop (ii) Sufficient (iii) Amplify (iv) Extend</li>
                        <li>b. The word <strong>Grieve</strong> means (i) Blind (ii) Observe (iii) Mourn(iv) Run</li>
                        <li>c. The meaning of <strong>Fund</strong> is (i) Grant (ii) Regret (iii) Withdrawn (iv) Accept</li>
                        <li>d. Find which one is not a synonym of <strong>Designated</strong> (i)Announced (ii) Regretted (iii) Selected(iv) Decided</li>
                        <li>e. What does the word <strong>Commercialized</strong> mean? (i) Fame-oriented (ii) Customized(iii) Personalized (iv) Money-oriented</li>
                    </ul>
                    <p><strong>2. Answer the following questions:</strong></p>
                     <ol type="a">
                         <li>What was the early name of “Mother’s Day”</li>
                         <li>What did Ann Reeves Jarvis do for mothers after U.S. Civil War?</li>
                         <li>Who declared the first “Mother’s Day” and why?</li>
                         <li>When did we start celebrating Mother’s Day officially around the world?</li>
                         <li>“The day has become commercialized”- do you agree with this statement? Why?</li>
                     </ol>
                </Exercise>
                <Quiz questions={readingPassage8Quiz} />
            </div>
        )
    },
    {
        id: 'paragraph-writing',
        title: 'How to Write a Paragraph',
        category: 'Mid Term Materials',
        component: () => (
             <div>
                <h3>What is a paragraph?</h3>
                <p>Paragraphs are comprised of sentences, but not random sentences. A paragraph is a group of sentences organized around a central topic. In fact, the basic rule of paragraph writing is to focus on one idea. A solidly written paragraph takes its readers on a clear path, without <Translatable>detours</Translatable>.</p>
                <h3>Qualities of a good paragraph</h3>
                <p>A basic paragraph structure usually consists of five sentences: the topic sentence, few supporting sentences, and a concluding sentence. But the secrets to paragraph writing lay in four essential elements, which when used correctly, can make an okay paragraph into a <strong>great</strong> paragraph.</p>
                <ol>
                    <li><strong>Element #1: Unity.</strong> Unity in a paragraph begins with the topic sentence. Every paragraph has one single, controlling idea that is expressed in its topic sentence, which is typically the first sentence of the paragraph. A paragraph is unified around this main idea, with the supporting sentences providing detail and discussion.</li>
                    <li><strong>Element #2: Order.</strong> Order refers to the way you organize your supporting sentences. Whether you choose chronological order, order of importance, or another logical presentation of detail, a solid paragraph always has a definite organization. Order helps the reader grasp your meaning and avoid confusion.</li>
                    <li><strong>Element #3: Coherence.</strong> Coherence is the quality that makes your writing understandable. Sentences within a paragraph need to connect to each other and work together as a whole. One of the best ways to achieve coherency is to use <strong>transition words</strong>. These words create bridges from one sentence to the next.</li>
                    <li><strong>Element #4: Completeness.</strong> Completeness means a paragraph is well-developed. If all sentences clearly and sufficiently support the main idea, then your paragraph is complete. Usually three supporting sentences, in addition to a topic sentence and concluding sentence, are needed for a paragraph to be complete.</li>
                </ol>
                <h3>Transitional Words</h3>
                <TransitionalWordsTable title="Addition" words={["again", "also", "and", "besides", "equally", "furthermore", "in addition", "indeed", "in fact", "moreover", "next", "too"]} />
                <TransitionalWordsTable title="Contrast" words={["but", "however", "in contrast", "instead", "conversely", "nevertheless", "on the other hand", "whereas", "while", "yet", "although", "despite"]} />
                <TransitionalWordsTable title="Time and Sequence" words={["after", "afterwards", "at first", "finally", "meanwhile", "next", "soon", "then", "later", "subsequently", "as soon as"]} />
                 <h3>Paragraph writing: A Step-by-Step Process</h3>
                 <ol>
                    <li><strong>Decide the Topic of Your Paragraph and prepare an outline:</strong> Know what you are writing about. Note key terms from the prompt.</li>
                    <li><strong>Develop a Topic Sentence:</strong> This sentence should state the main topic and a controlling idea. For example: "People can avoid <Translatable>plagiarizing</Translatable> (topic) by <strong>taking certain precautions</strong> (controlling idea)."</li>
                    <li><strong>Demonstrate Your Point:</strong> Provide information to prove, illustrate, clarify, and/or exemplify your point using facts, details, examples, and quotations.</li>
                    <li><strong>Give Your Paragraph Meaning:</strong> Explain why the information you provided is relevant, meaningful, or interesting.</li>
                    <li><strong>Conclude:</strong> Add a concluding sentence that summarizes your points and reinforces the topic sentence. Use linking words like 'therefore' or 'thus'.</li>
                    <li><strong>Look Over and Proofread:</strong> Always revise your work. Read it out loud to check for sense and flow.</li>
                 </ol>
                <Quiz questions={paragraphWritingQuiz} />
            </div>
        )
    },
    {
        id: 'descriptive-paragraph',
        title: 'Descriptive Paragraph',
        category: 'Mid Term Materials',
        component: () => (
            <div>
                <p>A descriptive paragraph paints a picture with words. It uses sensory details to describe a person, place, or object, allowing the reader to experience it vividly.</p>
                <h3>Techniques of describing a place</h3>
                <ol>
                    <li>Start by describing the first thing that strikes you.</li>
                    <li>Highlight small details to make your description interesting.</li>
                    <li>Use surprising, <Translatable>exotic</Translatable> language to make the place come to life.</li>
                    <li>Write about how you react to the place.</li>
                    <li>Include only the most important details so you don’t bog your reader down.</li>
                    <li>Consider all five senses: touch, smell, sound, taste, and sight.</li>
                </ol>
                <div className="example-box">
                    <h4>Example: Describing a Lake</h4>
                    <p><strong>Pre-writing using senses:</strong></p>
                    <ul>
                        <li><strong>Touch:</strong> warm water, hot sand, heat</li>
                        <li><strong>Smell:</strong> fresh air, fish, hot dogs, sun block</li>
                        <li><strong>Sound:</strong> laughing, splashing, music</li>
                        <li><strong>Taste:</strong> sand, lotion</li>
                        <li><strong>Sight:</strong> the sun, sand, children, lifeguards, boats</li>
                    </ul>
                    <p><strong>Resulting Paragraph:</strong> Lake Harriet is a great place to swim and relax. In the summer, the water is warm and clean, and the beaches are large enough to accommodate groups of people seeking relief from a midsummer <Translatable>scorcher</Translatable>. The sweet scent of sun block wafts through the air from sunbathers. Children laugh and splash in the water, and nearby volleyball games stir passionate shouts. In the distance, sailboats catch the soft breezes that ripple the lake's surface. This is what summer is all about!</p>
                </div>
                <h3>Techniques of describing a person</h3>
                <ol>
                    <li>Start with a general topic sentence that introduces the person.</li>
                    <li>Focus on the most striking part of their appearance first.</li>
                    <li>Use physical details that hint at the person’s personality.</li>
                    <li>Use figurative language like similes and metaphors.</li>
                </ol>
                 <Exercise solution={
                    <p>"He is kind-hearted, very thoughtful, and friendly to everyone."</p>
                }>
                    <h4>Exercise: Combining Sentences</h4>
                    <p>Combine the following two sentences into one by listing the adjectives: "He is kind-hearted. He is very thoughtful and friendly to everyone."</p>
                 </Exercise>
                <Quiz questions={descriptiveParagraphQuiz} />
            </div>
        )
    },
     {
        id: 'narrative-paragraph',
        title: 'Narrative Paragraph',
        category: 'Mid Term Materials',
        component: () => (
            <div>
                <p><strong>Definition:</strong> A narrative paragraph tells a story using specific details in chronological (time) order.</p>
                <p><strong>Purpose:</strong> To show the reader the events that happened.</p>
                <p>In academic writing, an incident is often used to <Translatable>illustrate</Translatable> a larger point. A narrative paragraph answers the 5-wh questions (what, when, where, who, why) and 1 h-question (how).</p>
                <h3>Use of Tenses</h3>
                <ul>
                    <li><strong>Simple Past:</strong> Use for a succession of events. <em>"I got up, went to the kitchen, and opened the door."</em></li>
                    <li><strong>Past Continuous:</strong> Use for an interrupted action. <em>"Sharon <strong>was working</strong> in the garden when the telephone <strong>rang</strong>."</em></li>
                    <li><strong>Past Perfect:</strong> Use for actions that were finished before another past action. <em>"Janet didn't join us for dinner as she <strong>had already eaten</strong>."</em></li>
                </ul>
                 <h3>Use of Transitional Devices</h3>
                 <p>Start sentences with linking phrases like 'Then,', 'Next,', 'After that,', and 'Finally,' to connect sentences and show time relationships in your narrative writing.</p>
                <div className="example-box">
                    <h4>Example: A Travel Nightmare</h4>
                    <p>When I decided to travel across Europe with a backpack, I did not think I would meet the local police. My best friend and I were sitting in Frankfurt on a train bound for Paris when the nightmare began. A young man came to the window and asked me at what time the train leaves. It took us only ten seconds to open the window and answer him. When we turned away from the window and sat down on our seats, we noticed that our backpacks were missing. Quickly, we got off the train and went to the police station. They explained that it was a common way of stealing bags; one person distracts a passenger while another steals their valuables. That is how our nightmare came to a surprising end.</p>
                </div>
                 <Exercise solution={
                     <p>Yesterday evening Jack <strong>got</strong> home <strong>at</strong> half past five. He immediately <strong>made</strong> himself a cup <strong>of</strong> coffee and <strong>sat down</strong> to read a book. He <strong>read</strong> the book <strong>until</strong> half past seven. Then, he <strong>made</strong> dinner and <strong>got ready</strong> to go out with his friends. When his friends <strong>arrived</strong>, they <strong>decided</strong> to go out to see a film. He <strong>stayed out</strong> until midnight with his friends. Finally, he <strong>fell</strong> asleep <strong>at</strong> about one o'clock.</p>
                }>
                    <h4>Exercise: Using Past Verbs and Prepositions</h4>
                    <p>Complete the following sentences to form a paragraph. Use the past tense of the verb and the correct preposition.</p>
                    <p>Yesterday evening Jack _____ (get) home _____ (preposition) half past five. He immediately _____ (make) himself a cup _____ (preposition) coffee and _____ (sit down) to read a book. He _____ (read) the book _____ (preposition) half past seven. Then, he _____ (make) dinner and _____ (get ready) to go out with his friends. When his friends _____ (arrive), they _____ (decide) to go out to see a film. He _____ (stay out) until midnight with his friends. Finally, he _____ (fall) asleep _____ (preposition) about one o'clock.</p>
                 </Exercise>
                <Quiz questions={narrativeParagraphQuiz} />
            </div>
        )
    },
     {
        id: 'cause-effect-paragraph',
        title: 'Cause-Effect Paragraph',
        category: 'Mid Term Materials',
        component: () => (
            <div>
                <p><strong>Definition:</strong> A cause and effect paragraph shows the result or results that follow from an event (the cause or causes).</p>
                <p><strong>Purpose:</strong> To explain to the reader how one thing may affect another.</p>
                <p>Cause-effect paragraphs can be structured in two main ways:</p>
                <ul>
                    <li><strong>Focus on causes:</strong> The paragraph explains the reasons *why* something happened. The topic sentence introduces an effect, and the supporting sentences detail its causes.</li>
                    <li><strong>Focus on effects:</strong> The paragraph explains *what happens* as a result of something. The topic sentence introduces a cause, and the supporting sentences detail its effects.</li>
                </ul>
                <h3>Useful Transitional Devices</h3>
                <ul>
                    <li><strong>For Cause:</strong> For, because, since, due to, for this reason, creates, leads to...</li>
                    <li><strong>For Effect:</strong> So, as a consequence, as a result, consequently, therefore, thus, hence...</li>
                </ul>
                <div className="example-box">
                    <h4>Example: Pollution and Human Life (Focus on Effects)</h4>
                    <p>Pollution which is one of the biggest problems facing the world today has many effects on human life. <strong>First of all</strong>, pollution is bad for people's health. <strong>For example</strong>, smog, caused by car's exhaust fumes, can lead to lung diseases. <strong>Also</strong>, polluted food and water can cause cancer. <strong>Another effect</strong> of pollution is the destruction of human habitat. <strong>Thus</strong>, an oil spill can make an area uninhabitable. <strong>To sum up</strong>, pollution has many negative effects on the lives of humans.</p>
                </div>
                <Quiz questions={causeEffectParagraphQuiz} />
            </div>
        )
    },
    {
        id: 'tense',
        title: 'Tense',
        category: 'Mid Term Materials',
        component: () => (
            <div>
                <p>In grammar, tense is a category that expresses time reference. Tenses are usually <Translatable>manifested</Translatable> by the use of specific forms of verbs, particularly in their <Translatable>conjugation</Translatable> patterns.</p>
                
                <h2>Present Tense</h2>
                <p>Present tense has four different forms: Simple Present, Present Progressive (Continuous), Present Perfect, and Present Perfect Progressive.</p>
                
                <h4>Present Indefinite Tense/ Simple Present Tense</h4>
                <p>The present indefinite tense <Translatable>denotes</Translatable> a <Translatable>stative</Translatable> or <Translatable>habitual</Translatable> or eternally true action. It's used for actions that happen regularly (always, usually, every day), or are general facts.</p>
                <p><strong>Structure:</strong> Subject + base verb (+ s/es for third-person singular). Example: <em>I know Samia. He understands it.</em></p>

                <h4>Present Progressive (Continuous) Tense</h4>
                <p>This is used to indicate an ongoing action at the present moment (now, at this moment, right now). It can also be used to demonstrate future time.</p>
                <p><strong>Structure:</strong> Subject + am/is/are + verb + ing. Example: <em>I am going to the university. Sami is leaving for Bhutan tomorrow.</em></p>

                <h4>Present Perfect Tense</h4>
                <p>Used to indicate an action that occurred at an <Translatable>indefinite</Translatable> time in the past but has an effect on the present, or an action that began in the past and is still ongoing.</p>
                <p><strong>Structure:</strong> Subject + have/has + past participle. Example: <em>Sami has read the book. He has lived in this apartment for 15 years.</em></p>
                <p><strong>Note:</strong> <em>Already</em> comes between have/has and the past participle; <em>yet</em> appears with a negative form at the end of the sentence.</p>

                <h4>Present Perfect Progressive (Continuous)</h4>
                <p>Used to indicate an action that began in the past and is still occurring in the present, emphasizing the duration of the action.</p>
                <p><strong>Structure:</strong> Subject + have/has + been + [verb + ing]. Example: <em>Sami has been reading for 3 hours.</em></p>
                
                <Exercise solution={
                    <p>1. is listening, 2. are staying, 3. go, 4. is buying, 5. has, 6. leave, 7. are driving, 8. meet, 9. go, 10. comes, 11. am having, 12. does</p>
                }>
                    <h4>Exercise I: Present Simple and Progressive</h4>
                    <p>Complete the sentences with the verbs in brackets.</p>
                    <ol>
                        <li>Look. He ______ to us. (listen)</li>
                        <li>We ______ at a hotel this week. (stay)</li>
                        <li>I ______ to bed early on Sundays. (go)</li>
                        <li>My mum is at the shop. She ______ a new dress. (buy)</li>
                        <li>Jill ______ a lot of money. (have)</li>
                        <li>They usually ______ on Sunday. (leave)</li>
                        <li>Please, stop! You ______ so fast! (drive)</li>
                        <li>We ______ in Berlin each year. (meet)</li>
                        <li>We ______ to discos on Fridays. (go)</li>
                        <li>He normally ______ on time. (come)</li>
                        <li>I can't hear you! I ______ a shower. (have)</li>
                        <li>Sam ______ his homework at night. (do)</li>
                    </ol>
                </Exercise>
                 <Exercise solution={
                    <p>1. She has been making puddings all day.<br/>2. How many puddings has she made?<br/>3. I have been looking for my keys since we came home.<br/>4. I have looked for my keys several times.</p>
                }>
                    <h4>Exercise III: Present Perfect Simple and Continuous</h4>
                     <p>Use the words in brackets to complete these sentences.</p>
                     <ol>
                        <li>She ______ puddings all day. She's pretty tired. (make)</li>
                        <li>How many puddings ______ she ______? (make)</li>
                        <li>I ______ for my keys since we came home. Where are they? (look)</li>
                        <li>I ______ for my keys several times. But I haven't found them. (look)</li>
                     </ol>
                </Exercise>

                 <h2>Past Tense</h2>
                 <p>Past tense has four forms: Simple Past, Past Progressive, Past Perfect, and Past Perfect Progressive.</p>
                
                 <h4>Past Indefinite Tense / Simple Past Tense</h4>
                 <p>Used to indicate a finished or completed action that occurred at a specific point in time in the past.</p>
                 <p><strong>Structure:</strong> Subject + verb in the past form. Example: <em>Sami went to Mexico last year.</em></p>

                 <h4>Past Progressive (Continuous) Tense</h4>
                 <p>Used to demonstrate an action that was happening in the past for a period of time, often when it was interrupted by another action.</p>
                 <p><strong>Structure:</strong> Subject + was/were + verb + ing. Example: <em>Sami was sleeping yesterday at 6:30 AM. When I went out, Samia was shouting from behind.</em></p>

                 <h4>Past Perfect Tense</h4>
                 <p>Used to demonstrate an action that occurred before another action in the past. There are usually two completed actions in the sentence.</p>
                 <p><strong>Structure:</strong> Subject + had + past participle form of the main verb. Example: <em>Samia had completed the task before the teacher asked.</em></p>

                 <h4>Past Perfect Progressive Tense</h4>
                 <p>An extension of the past perfect tense, used to demonstrate an action which continued for a specific period but stopped before another action.</p>
                 <p><strong>Structure:</strong> Subject + had + been + verb+ing. Example: <em>Akram had been playing cricket for 18 years before he retired.</em></p>
                
                 <Exercise solution={<p>1. I <strong>did</strong> my homework... 2. Correct. 3. While daddy <strong>wasn't looking</strong>... 4. ...at 10 I <strong>called</strong> her. 5. You <strong>were talking</strong>. 6. Where <strong>did you study</strong>? 7. Correct. 8. I <strong>took</strong> her to Dover. 9. ...the sun <strong>shone</strong>. 10. Correct.</p>}>
                    <h4>Exercise I: Past Simple and Continuous Mistakes</h4>
                    <p>Find mistakes and correct them.</p>
                    <ol>
                        <li>I was doing my homework first and then I had a rest.</li>
                        <li>My mum was often driving when she was younger.</li>
                        <li>While daddy didn't look, Susan put his key in her pocket.</li>
                        <li>I needed to talk to her. And at 10 I was calling her.</li>
                        <li>I saw you with Jill at the cafe. You talked.</li>
                    </ol>
                 </Exercise>

                <h2>Future Tense</h2>
                <p>The future tense refers to a time later than now, and expresses facts or certainty.</p>

                <h4>Simple Future Tense (will)</h4>
                <p>Used to predict a future event, express a <Translatable>spontaneous</Translatable> decision, show willingness, or give an order.</p>
                <p>Example: <em>It will rain tomorrow. I'll pay for the tickets by credit card.</em></p>

                <h4>Will vs. Going To</h4>
                <ul>
                    <li>Use <strong>GOING TO</strong> for actions you have already decided on (prior plans) or when there are definite signs something is going to happen (evidence).</li>
                    <li>Use <strong>WILL</strong> for rapid decisions made at the moment of speaking, or for predictions based on belief.</li>
                </ul>

                <h4>Future Continuous Tense</h4>
                <p>Refers to an unfinished action or event that will be in progress at a time later than now.</p>
                <p><strong>Structure:</strong> will + be + verb+ing. Example: <em>This time next week I will be exploring the valley of Sajek.</em></p>
                
                <h4>Future Perfect Tense</h4>
                <p>Refers to a completed action in the future. We are projecting ourselves forward and looking back at an action that will be completed.</p>
                <p><strong>Structure:</strong> will + have + past participle. Example: <em>By the time you read this, I will have left.</em></p>

                <h4>Future Perfect Continuous</h4>
                <p>Refers to events or actions that are currently unfinished but will be finished at some future time, emphasizing the duration.</p>
                <p><strong>Structure:</strong> will + have + been + verb+ing. Example: <em>I will have been waiting here for three hours by six o'clock.</em></p>

                <Exercise solution={<p>1. will be flying, 2. we'll be staying, 3. will be working, 4. it'll be snowing, 5. I'll take, 6. we'll be skiing, 7. I'll move, 8. will be using</p>}>
                    <h4>Exercise I: Future Simple or Continuous</h4>
                    <p>Rewrite the underlined forms.</p>
                    <ol>
                        <li>Don't call me at 10 o'clock. <u>I am going to fly</u> to Spain.</li>
                        <li>I suppose <u>we're going to stay</u> at a hotel next summer.</li>
                        <li>Come to see me in the afternoon. <u>I work</u> in the garden.</li>
                        <li>Do you think <u>it is snowing</u> at the weekend?</li>
                        <li>Is the coat OK? - Yes, <u>I am taking it</u>.</li>
                    </ol>
                </Exercise>
                <Exercise solution={<p>1. will have, 2. will start, 3. will be swimming, 4. am going to practice, 5. will have improved, 6. am going to learn</p>}>
                    <h4>Exercise V: Mixed Future Tenses</h4>
                     <p>Complete the passage with the correct form of future tense.</p>
                     <p>Sami’s family usually comes to stay with us for the new year, but this new year we are going to visit them instead. They live in Cox’s Bazar. I can hardly wait – I a) ______ (have) a fantastic time there. School holiday’s b) ______ (start) on Friday, and we are going to leave the following morning. At this time next week, I c) ______ (swim) in the sea. He’s an expert, and he d) ______ (practice) with me every day. By the last day of our visit... I hope by then I e) ______ (improve) enough to swim with them. Next year, I f) ______ (learn) scuba diving.</p>
                </Exercise>

                <Quiz questions={tenseQuiz} />
            </div>
        )
    },
    {
        id: 'subject-verb-agreement',
        title: 'Subject-Verb Agreement',
        category: 'Mid Term Materials',
        component: () => (
            <div>
                <p>Being able to find the right subject and verb will help you correct errors of subject-verb agreement. The basic rule is that a singular subject takes a singular verb, while a plural subject takes a plural verb.</p>
                
                <h3>Key Rules</h3>
                <p><strong>Rule 1.</strong> A subject will come before a phrase beginning with 'of'. This is a key rule for understanding subjects. The word 'of' is the <Translatable>culprit</Translatable> in many, perhaps most, subject-verb mistakes.
                    <br/><em>Incorrect:</em> A bouquet of yellow roses lend color...
                    <br/><em>Correct:</em> A bouquet of yellow roses <strong>lends</strong>... (The subject is 'bouquet', not 'roses')</p>

                <p><strong>Rule 2.</strong> Two singular subjects connected by 'or', 'either/or', or 'neither/nor' require a singular verb.
                    <br/><em>Example:</em> My aunt or my uncle <strong>is</strong> arriving by train today.</p>

                <p><strong>Rule 3.</strong> The verb in an 'or', 'either/or', or 'neither/nor' sentence agrees with the noun or pronoun closest to it.
                    <br/><em>Example:</em> Neither the serving bowl nor the plates <strong>go</strong> on that shelf. (Plates is plural and closer to the verb)</p>

                <p><strong>Rule 4.</strong> As a general rule, use a plural verb with two or more subjects when they are connected by 'and'.
                    <br/><em>Example:</em> A car and a bike <strong>are</strong> my means of transportation.</p>

                <p><strong>Rule 5a.</strong> Sometimes the subject is separated from the verb by words such as 'along with', 'as well as', 'besides', 'not', etc. These words are not part of the subject.
                    <br/><em>Example:</em> The politician, along with the newsmen, <strong>is</strong> expected shortly.</p>

                <p><strong>Rule 6.</strong> In sentences beginning with 'here' or 'there', the true subject follows the verb.
                    <br/><em>Example:</em> There <strong>are</strong> four hurdles to jump. (The subject is 'hurdles')</p>

                <p><strong>Rule 7.</strong> Use a singular verb with distances, periods of time, sums of money, etc., when considered as a unit.
                    <br/><em>Example:</em> Five years <strong>is</strong> the maximum sentence for that offense.</p>
                
                <p><strong>Rule 9.</strong> The word 'were' replaces 'was' in sentences that express a wish or are contrary to fact (the <Translatable>subjunctive</Translatable> mood).
                    <br/><em>Example:</em> If Joe <strong>were</strong> here, you'd be sorry.</p>

                <Exercise solution={<p>1. talks, 2. looks, 3. swim, 4. drives, 5. run, 6. lives, 7. cooks, 8. walk, 9. appears, 10. bounces</p>}>
                    <h4>Exercise I</h4>
                    <p>Circle the correct verb in each of the sentences below.</p>
                    <ol>
                        <li>Your friend (talk-talks) too much.</li>
                        <li>The man with the roses (look-looks) like your brother.</li>
                        <li>The women in the pool (swim-swims) well.</li>
                        <li>Bill (drive-drives) a cab.</li>
                        <li>The football players (run-runs) five miles every day.</li>
                    </ol>
                </Exercise>
                <Quiz questions={subjectVerbAgreementQuiz} />
            </div>
        )
    },
    {
        id: 'sentence-fragments',
        title: 'Sentence Fragments',
        category: 'Mid Term Materials',
        component: () => (
            <div>
                <h3>The Basics</h3>
                <p>A complete sentence has three components: a subject (the actor), a <Translatable>predicate</Translatable> (the verb or action), and a complete thought (it can stand alone and make sense).</p>
                
                <h3>Sentence Fragments</h3>
                <p>A sentence fragment is an incomplete sentence. Some fragments are incomplete because they lack either a subject or a verb, or both. The fragments that most students have trouble with, however, are dependent clauses—they have a subject and a verb, so they look like complete sentences, but they don’t express a complete thought.</p>
                <p>Example of a fragment: <em>Because his car was in the shop.</em> (What did he do? The thought is incomplete.)</p>
                <p>This is a fragment because it begins with a <Translatable>subordinator</Translatable> (subordinating conjunction) like 'Because', 'After', 'When', 'Since', or 'If'.</p>
                <p>To fix a fragment, you need to attach the dependent clause to an independent clause.</p>
                <p><em>Correct:</em> <strong>Because his car was in the shop, John took the bus.</strong></p>
                
                <Exercise solution={<p>1. S, F | 2. S, F | 3. S, F | 4. S, F | 5. F, F | 6. S, S | 7. F, S | 8. S, S | 9. F, S | 10. S, S</p>}>
                    <h4>Exercise I</h4>
                    <p>Indicate whether each part is a fragment (F) or sentence (S).</p>
                    <ol>
                        <li>Startled by the loud noise of the engine. I dropped the wrench and jumped out of the way.</li>
                        <li>Sami was standing on the corner. Watching all the cars go by.</li>
                        <li>Ridita gathered some dry twigs. And tried to start a fire for us.</li>
                        <li>All of us waited at the door. To let the man in the wheelchair by.</li>
                        <li>Written by a Black poet. Who had spent many years in the ghetto.</li>
                    </ol>
                </Exercise>
                <Quiz questions={sentenceFragmentsQuiz} />
            </div>
        )
    },
    {
        id: 'word-formation',
        title: 'Word Formation',
        category: 'Mid Term Materials',
        component: () => (
            <div>
                <p>Word formation is the process of creating new words from existing words. This often involves adding prefixes or suffixes to a root word, or converting a word from one part of speech to another (e.g., from a verb to a noun).</p>
                
                <div className="table-container">
                    <table className="word-formation-table">
                        <thead>
                            <tr>
                                <th>Verbs</th>
                                <th>Nouns</th>
                                <th>Adjectives</th>
                                <th>Adverbs</th>
                            </tr>
                        </thead>
                        <tbody>
                            {WordFormationData.map((row, index) => (
                                <tr key={index}>
                                    <td>{row[0]}</td>
                                    <td>{row[1]}</td>
                                    <td>{row[2]}</td>
                                    <td>{row[3]}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Exercise solution={
                    <ol>
                        <li>FLIGHT</li>
                        <li>RELATIONSHIP</li>
                        <li>PAINLESS</li>
                        <li>EXPRESSION</li>
                        <li>DELIVERY</li>
                        <li>SUCCESS</li>
                        <li>CERTAINLY</li>
                        <li>NATIONALITY</li>
                        <li>CHOICE</li>
                        <li>PERSONALITY</li>
                        <li>IMAGINATION</li>
                        <li>BORING</li>
                        <li>CARELESS</li>
                        <li>UNBELIEVABLE</li>
                        <li>SPEECH</li>
                        <li>INFORMATION</li>
                        <li>NOISY</li>
                        <li>CONFUSING</li>
                    </ol>
                }>
                    <h4>Word Formation Examples</h4>
                    <p>Complete the sentences with the correct form of the word in parentheses.</p>
                    <ol>
                        <li>How long is the ______ from Rome to Paris? (FLY)</li>
                        <li>I have a very good ______ with both my parents (RELATION)</li>
                        <li>Pulling my front tooth didn’t hurt. – It was completely ______ (PAIN).</li>
                        <li>I can tell from your ______ that you’re not really happy (EXPRESS)</li>
                        <li>We offer free ______ for purchases over € 100 (DELIVER).</li>
                        <li>James hasn’t had a lot of ______ lately, so I hope he’ll do well with his new company (SUCCEED)</li>
                        <li>It is ______ colder today that it was yesterday (CERTAIN).</li>
                        <li>What ______ is he? Spanish or Portuguese? (NATION)</li>
                    </ol>
                </Exercise>
                <Quiz questions={wordFormationQuiz} />
            </div>
        )
    },
    {
        id: 'academic-word-list-1',
        title: 'Academic Word List 1',
        category: 'Mid Term Materials',
        component: AcademicWordList1Component
    },
    {
        id: 'compare-contrast-paragraph',
        title: 'Compare & Contrast Paragraph',
        category: 'Final Term Materials',
        component: () => (
            <div>
                <p><strong>Definition:</strong> A comparison paragraph explains the similarities in two subjects. A contrast paragraph explains the differences in two subjects.</p>
                <p><strong>Purpose:</strong> To show how subjects are alike or different.</p>
                <h3>Methods for Organizing</h3>
                <h4>Point-by-Point Method</h4>
                <p>This method alternates between the two subjects, discussing one point at a time for each.</p>
                <ul>
                    <li>Point 1 - discuss Subject A</li>
                    <li>Point 1 - discuss Subject B</li>
                    <li>Point 2 - discuss Subject A</li>
                    <li>Point 2 - discuss Subject B</li>
                </ul>
                <h4>Block / Subject-by-Subject Method</h4>
                <p>This method presents all arguments related to Subject A first, and then presents all the arguments for Subject B.</p>
                <ul>
                    <li>Subject A - Point 1, Point 2, Point 3</li>
                    <li>Subject B - Point 1, Point 2, Point 3</li>
                </ul>
                <h3>Useful Transitional Devices</h3>
                <p><strong>For Comparison:</strong> similar to, similarly, in the same way, like, equally, also, too, each of</p>
                <p><strong>For Contrast:</strong> in contrast, on the other hand, different from, whereas, while, unlike, however, but</p>
                <div className="example-box">
                    <h4>Example: Basketball and Soccer</h4>
                    <p>Basketball and soccer are sports with many similarities and differences. <strong>Both</strong> sports are fun to play and are played with a round ball. <strong>Similarly</strong>, they both provide a ton of cardiovascular exercise. <strong>However</strong>, the differences are also clear. A basketball player uses his hands, <strong>whereas</strong> a soccer player uses his feet. <strong>In contrast</strong> to basketball which is played indoors, soccer is usually played outside on a large field.</p>
                </div>
                 <Exercise solution={
                    <p>This exercise requires students to write their own paragraphs. A sample answer could compare location (city is crowded, urban is less so), job opportunities (more in the city), and lifestyle (faster-paced in the city, quieter in urban/suburban areas).</p>
                }>
                    <h4>Exercise 1</h4>
                    <p>Write a compare and/or contrast paragraph between city life and urban life.</p>
                 </Exercise>
                <Quiz questions={compareContrastQuiz} />
            </div>
        )
    },
    {
        id: 'argumentative-paragraph',
        title: 'Argumentative Paragraph',
        category: 'Final Term Materials',
        component: () => (
            <div>
                <p><strong>Definition:</strong> An argument is an opinion (a claim) supported by facts (evidence).</p>
                <p><strong>Purpose:</strong> To present a position and to have an audience adopt or at least seriously consider your argument.</p>
                <h3>Outline</h3>
                <ul>
                    <li><strong>Topic Sentence:</strong> Identify what is being argued for or against (your claim).</li>
                    <li><strong>Support Sentences:</strong> Include evidence like facts, examples, statistics, and expert research. You can also include a counter-argument to show you've considered other views.</li>
                    <li><strong>Concluding Sentence:</strong> Restate what is being argued for and why.</li>
                </ul>
                 <h3>Useful Transitional Words</h3>
                <p><strong>For giving reasons:</strong> because, since, for, due to the fact that</p>
                <p><strong>For counter-argument:</strong> but, however, of course, nevertheless, although, despite</p>
                <p><strong>For concluding:</strong> therefore, as a result, in conclusion, thus, consequently</p>
                <div className="example-box">
                    <h4>Example: Technology makes us antisocial</h4>
                    <p>I agree with the statement that technology can make us antisocial. We are leading a luxurious lifestyle with the help of technology, <strong>but</strong> many things come with a price. <strong>For example</strong>, as smart phones have given us effortless life, it has affected us physically and socially. Kids spend time on phone playing games or watching videos. <strong>Consequently</strong>, they do not go for outings or any physical activities. <strong>To conclude</strong>, I would like to state that technology should be used as an aid to give comfort, but not as an alternative for real life socialization.</p>
                </div>
                <Quiz questions={argumentativeParagraphQuiz} />
            </div>
        )
    },
    {
        id: 'process-analysis-paragraph',
        title: 'Process Analysis Paragraph',
        category: 'Final Term Materials',
        component: () => (
            <div>
                <p><strong>Definition:</strong> A process paragraph uses details and examples to explain how to do something or how a thing works.</p>
                <p><strong>Purpose:</strong> To explain to the reader the order or steps needed to do something or to make something work.</p>
                <h3>Types of Process Analysis</h3>
                <ol>
                    <li><strong>Informative:</strong> Explains how something works (e.g., how a car engine functions). Usually written in the third person.</li>
                    <li><strong>Directive:</strong> Explains how to do something (e.g., how to change a tire). Usually written in the second person ("you").</li>
                </ol>
                <p>In both forms, the steps are typically organized in <strong><Translatable>chronological</Translatable> order</strong>.</p>
                 <h3>Useful Transitional Devices</h3>
                 <p><strong>At the start:</strong> At first, In the beginning, The first step...</p>
                 <p><strong>In the middle:</strong> Next, After that, Continuing with, Then...</p>
                 <p><strong>At the end:</strong> Finally, As you finish, The last step...</p>
                 <div className="example-box">
                    <h4>Example: Steps to Success (Job Interview)</h4>
                    <p>There are several steps that are necessary to prepare for a job interview. <strong>First of all</strong>, it is important to double check the time and location of the interview. <strong>Secondly</strong>, pick clothing that is appropriate for the type of job. <strong>Thirdly</strong>, before the interview, it is a good idea to do some research about the company. <strong>Finally</strong>, the applicant should end the interview positively with a handshake and enthusiasm about the job. By following these steps, applicants can increase their chances of hearing those exciting words, “You’re hired.”</p>
                </div>
                <Quiz questions={processAnalysisParagraphQuiz} />
            </div>
        )
    },
    {
        id: 'cover-letter-cv',
        title: 'Cover Letter & CV',
        category: 'Final Term Materials',
        component: () => (
            <div>
                <h3>What is a Cover Letter?</h3>
                <p>A cover letter is a document sent with your resume to provide additional information on your skills and experience. It provides detailed information on why you are qualified for the job you are applying for. Employers use cover letters as a way to <Translatable>screen</Translatable> applicants and to determine which candidates they would like to interview.</p>
                <h3>What is a Curriculum Vitae (CV)?</h3>
                <p>The curriculum vitae, also known as a CV or vita, is a comprehensive statement of your educational background, teaching, and research experience. It is the standard representation of <Translatable>credentials</Translatable> within academia.</p>
                <div className="example-box">
                    <h4>Cover Letter Example Snippet</h4>
                    <p><strong>Sub: Applying for the post of a Librarian</strong></p>
                    <p>Dear Sir,</p>
                    <p>I, Faria Islam, would like to apply for the position of a Librarian which was advertised in The New Age dated on 10 December, 2018.</p>
                    <p>I am enthusiastically applying for this position because I firmly believe that a combination of my natural ability, personality and work experience all make me an ideal candidate for this role. In my current position as a Librarian Intern with British Council Library, I have gained an insight into the different levels of library management.</p>
                </div>
                 <div className="example-box">
                    <h4>CV Example Snippet</h4>
                    <p><strong>Professional Summary:</strong></p>
                    <p>Enthusiastic, effective, passionate to take any kind of challenge. Assistant Head of Department with a proven record of helping children progress, providing positive learning experiences as well as building and maintaining effective behavior management systems. Enjoys sharing knowledge, inspiring both children and adults.</p>
                    <p><strong>Work Experience:</strong></p>
                    <p>11/2016 – Present<br/>Assistant Head of Department, Little Scholars’ School</p>
                </div>
                <Quiz questions={coverLetterCvQuiz} />
            </div>
        )
    },
    {
        id: 'formal-letter-format',
        title: 'Formal Letter Format',
        category: 'Final Term Materials',
        component: () => (
            <div>
                <p>A formal letter is any letter written for a formal purpose, whether that be a recommendation letter, an invitation letter, or a complaint letter. Any communication that is considered official enough to be explicitly written or typed is a formal letter.</p>
                <h3>Parts of a Formal Letter</h3>
                <p>Business letters usually contain the following information in this order:</p>
                <ol>
                    <li>Letterhead or sender's address</li>
                    <li>Date</li>
                    <li>Inside address (recipient's address)</li>
                    <li>Salutation (e.g., "Dear Mr. Chowdhury:")</li>
                    <li>Message/Body</li>
                    <li>Closing (e.g., "Yours sincerely," or "Yours faithfully,")</li>
                    <li>Signature</li>
                </ol>
                <h3>Key Formatting Points</h3>
                <ul>
                    <li>Use "Yours faithfully" when you do not know the recipient's name (e.g., "Dear Sir or Madam").</li>
                    <li>Use "Yours sincerely" when you know the recipient's name (e.g., "Dear Ms. Chowdhury").</li>
                    <li>The recipient's name in the salutation is followed by a colon (:).</li>
                    <li>The first paragraph should state the purpose of the letter. The last paragraph should state what action you expect the recipient to take.</li>
                </ul>
                <Quiz questions={formalLetterQuiz} />
            </div>
        )
    },
    {
        id: 'run-ons',
        title: 'Run-ons',
        category: 'Final Term Materials',
        component: () => (
            <div>
                <p>These are also called <Translatable>fused sentences</Translatable>. You are making a run-on when you put two complete sentences (a subject and its predicate and another subject and its predicate) together in one sentence without separating them properly.</p>
                <div className="example-box">
                    <p><strong>Example of a run-on:</strong></p>
                    <p><em>My favorite Mediterranean spread is hummus it is very garlicky.</em></p>
                    <p>This one sentence actually contains two complete sentences. Luckily, there are many ways to correct this.</p>
                </div>
                <h3>How to Correct a Run-on Sentence</h3>
                <ol>
                    <li><strong>Use a semicolon:</strong><br/><em>My favorite Mediterranean spread is hummus; it is very garlicky.</em></li>
                    <li><strong>Use a comma and a coordinating conjunction (for, and, nor, but, or, yet, so):</strong><br/><em>My favorite Mediterranean spread is hummus, for it is very garlicky.</em></li>
                    <li><strong>Use a subordinating conjunction:</strong><br/><em>My favorite Mediterranean spread is hummus because it is very garlicky.</em></li>
                    <li><strong>Make it into two separate sentences:</strong><br/><em>My favorite Mediterranean spread is hummus. It is very garlicky.</em></li>
                    <li><strong>Use an em-dash (a long dash) for emphasis:</strong><br/><em>My favorite Mediterranean spread is hummus—it is very garlicky.</em></li>
                </ol>
                <p><strong>REMEMBER:</strong> You CANNOT simply add a comma between the two sentences, or you’ll end up with what’s called a “<Translatable>comma splice</Translatable>.”</p>
                <h3>Finding Run-ons</h3>
                <p>Try these two tests:</p>
                <ul>
                    <li>Turn your sentence into a yes/no question.</li>
                    <li>Turn your sentence into a tag question (e.g., "...isn't it?").</li>
                </ul>
                <p>If the sentence is not a run-on, this is easy. "My favorite Mediterranean spread is hummus" becomes "Is my favorite Mediterranean spread hummus?"</p>
                <p>But the run-on "My favorite Mediterranean spread is hummus it is very garlicky" cannot become one single question. You have to break it apart: "Is my favorite Mediterranean spread hummus? Is it very garlicky?" This shows it's a run-on.</p>
                 <Exercise solution={<>
                    <ol>
                        <li>My mother, father, and sister are coming to dinner tonight. (This was already a list, not a run-on)</li>
                        <li>I like learning English, but it makes me tired.</li>
                        <li>My sister was taller than me when we were young; now I am the tallest. It is fun.</li>
                        <li>I love school and I love learning. My teacher is nice.</li>
                        <li>I don’t want much for my birthday, just some chocolates and a little toy car.</li>
                    </ol>
                 </>}>
                    <h4>Exercise I: Correcting Run-ons</h4>
                    <p>Try to correct the following run-on sentences.</p>
                    <ol>
                        <li>My mother and father and sister are coming to dinner tonight.</li>
                        <li>I like learning English it makes me tired.</li>
                        <li>My sister was taller than me when we were young now I am the tallest it is fun.</li>
                        <li>I love school, I love learning, my teacher is nice.</li>
                        <li>I don’t want much for my birthday just some chocolates and a little toy car.</li>
                    </ol>
                 </Exercise>
                <Quiz questions={runOnsQuiz} />
            </div>
        )
    },
    {
        id: 'modifiers',
        title: 'Modifiers',
        category: 'Final Term Materials',
        component: ModifiersComponent
    },
    {
        id: 'parallelism',
        title: 'Parallelism',
        category: 'Final Term Materials',
        component: ParallelismComponent
    },
    {
        id: 'confusing-word-pairs',
        title: 'Confusing Word Pairs',
        category: 'Final Term Materials',
        component: ConfusingWordPairsComponent
    },
    {
        id: 'phrasal-verbs',
        title: 'Phrasal Verbs',
        category: 'Final Term Materials',
        component: PhrasalVerbsComponent
    },
    {
        id: 'academic-word-list-2',
        title: 'Academic Word List 2',
        category: 'Final Term Materials',
        component: AcademicWordList2Component
    },
];

// --- APP & MAIN COMPONENTS ---

const Sidebar = ({ activeChapter, onChapterSelect, isSidebarOpen }: { activeChapter: string, onChapterSelect: (id: string) => void, isSidebarOpen: boolean }) => {
    const categories = useMemo(() => {
        return chapters.reduce<Record<string, { id: string; title: string; }[]>>((acc, chapter) => {
            const category = chapter.category;
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push({ id: chapter.id, title: chapter.title });
            return acc;
        }, {});
    }, []);

    return (
        <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
            <div className="sidebar-header">
                <h1 className="sidebar-title">ENG101</h1>
                <h2 className="sidebar-subtitle">Basic English Course</h2>
            </div>
            <nav>
                <ul className="sidebar-nav">
                    {Object.entries(categories).map(([category, items]) => (
                        <li key={category}>
                            <div className="nav-category">{category}</div>
                            <ul>
                                {items.map(chapter => (
                                    <li key={chapter.id}>
                                        <a
                                            className={`nav-item ${activeChapter === chapter.id ? 'active' : ''}`}
                                            onClick={() => onChapterSelect(chapter.id)}
                                        >
                                            {chapter.title}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    );
};

const App = () => {
    const [activeChapterId, setActiveChapterId] = useState('home');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    useEffect(() => {
        const styleTag = document.createElement('style');
        styleTag.innerHTML = GlobalStyles;
        document.head.appendChild(styleTag);
        return () => {
          document.head.removeChild(styleTag);
        };
    }, []);
    
    const handleChapterSelect = (id: string) => {
        setActiveChapterId(id);
        setIsSidebarOpen(false); // Close sidebar on selection
        window.scrollTo(0, 0); // Scroll to top of page
    };
    
    const ActiveChapter = chapters.find(ch => ch.id === activeChapterId)?.component;
    const activeChapterTitle = chapters.find(ch => ch.id === activeChapterId)?.title;
    
    return (
        <>
            <button className="menu-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                ☰
            </button>
            <Sidebar 
              activeChapter={activeChapterId} 
              onChapterSelect={handleChapterSelect}
              isSidebarOpen={isSidebarOpen}
            />
            <main className="main-content">
                <h1 className="content-header">{activeChapterTitle}</h1>
                {ActiveChapter && <ActiveChapter />}
            </main>
        </>
    );
};

// --- RENDER THE APP ---
const rootElement = document.getElementById('root');
if (rootElement) {
    const root = ReactDOM.createRoot(rootElement);
    root.render(<React.StrictMode><App /></React.StrictMode>);
}