// DOM Elements
const toggleDarkBtn = document.getElementById("toggleDark");
const form = document.getElementById('recommendForm');
const resultDiv = document.getElementById('result');
const chatForm = document.getElementById('chatForm');
const chatResponse = document.getElementById('chatResponse');
const typingIndicator = document.getElementById('typingIndicator');
const chatText = document.getElementById('chatText');
const userQuestion = document.getElementById('userQuestion');

// Check for saved theme preference or use system preference
document.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem('theme');
  
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.body.classList.add('dark');
    toggleDarkBtn.innerHTML = '☀️ Light Mode';
  } else {
    toggleDarkBtn.innerHTML = '🌙 Dark Mode';
  }
  
  // Animate containers on load
  setTimeout(() => {
    document.querySelectorAll('.container').forEach((container, index) => {
      container.style.opacity = '0';
      container.style.transform = 'translateY(20px)';
      container.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      
      setTimeout(() => {
        container.style.opacity = '1';
        container.style.transform = 'translateY(0)';
      }, index * 150);
    });
  }, 100);
});

// Dark mode toggle
toggleDarkBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  
  if (document.body.classList.contains('dark')) {
    toggleDarkBtn.innerHTML = '☀️ Light Mode';
    localStorage.setItem('theme', 'dark');
  } else {
    toggleDarkBtn.innerHTML = '🌙 Dark Mode';
    localStorage.setItem('theme', 'light');
  }
});

// Calculate BMI and calorie needs
function calculateHealth(weight, height, age, gender, activity) {
  // BMI Calculation
  const heightInMeters = height / 100;
  const bmi = weight / (heightInMeters * heightInMeters);
  
  // BMR Calculation (Mifflin-St Jeor Equation)
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }
  
  // TDEE (Total Daily Energy Expenditure) based on activity level
  const activityFactors = {
    'sedentary': 1.2,
    'lightly_active': 1.375,
    'moderately_active': 1.55,
    'very_active': 1.725,
    'extra_active': 1.9
  };
  
  const tdee = Math.round(bmr * activityFactors[activity]);
  
  return {
    bmi: bmi.toFixed(1),
    bmr: Math.round(bmr),
    tdee: tdee
  };
}

// Nutrition recommendation form
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  // Collect form data
  const formData = new FormData(form);
  const data = {};
  formData.forEach((value, key) => {
    data[key] = ['weight', 'height', 'age'].includes(key) ? parseInt(value) : value;
  });
  
  // Show loading state
  resultDiv.innerHTML = '<div class="loading-spinner"></div> Processing data and preparing recommendations...';
  resultDiv.classList.add('loading');
  
  try {
    // Calculate health metrics
    const healthMetrics = calculateHealth(data.weight, data.height, data.age, data.gender, data.activity);
    
    // Adjust calories based on objective
    let targetCalories = healthMetrics.tdee;
    if (data.objective === 'weight_loss') {
      targetCalories = Math.round(healthMetrics.tdee * 0.85); // 15% deficit
    } else if (data.objective === 'muscle_gain') {
      targetCalories = Math.round(healthMetrics.tdee * 1.1); // 10% surplus
    }
    
    // API call
    const res = await fetch('https://ml-resep-service-1036840411639.asia-southeast2.run.app/getRecomend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...data,
        targetCalories
      })
    });
    
    const json = await res.json();
    resultDiv.classList.remove('loading');
    
    // Format and display results
    if (Array.isArray(json)) {
      // Health metrics summary
      let bmiCategory;
      if (healthMetrics.bmi < 18.5) bmiCategory = 'Underweight';
      else if (healthMetrics.bmi < 25) bmiCategory = 'Normal';
      else if (healthMetrics.bmi < 30) bmiCategory = 'Overweight';
      else bmiCategory = 'Obesity';
      
      let outputHtml = `
      <div class="summary-stats">
        <div class="stat-box">
          <p class="stat-value">${healthMetrics.bmi}</p>
          <p class="stat-label">BMI (${bmiCategory})</p>
        </div>
        <div class="stat-box">
          <p class="stat-value">${healthMetrics.bmr}</p>
          <p class="stat-label">BMR (calories)</p>
        </div>
        <div class="stat-box">
          <p class="stat-value">${targetCalories}</p>
          <p class="stat-label">Target Calories</p>
        </div>
      </div>
      <h3>✨ Food Recommendations:</h3>`;
      
      // Food recommendations
      json.forEach(item => {
        outputHtml += `
        <div class="recommendation-item">
          <span class="food-name">${item.Name}</span>
          <span class="calories">${item.Calories} calories</span>
        </div>`;
      });
      
      // Nutrition tips based on objective
      let nutritionTip = '';
      if (data.objective === 'weight_loss') {
        nutritionTip = 'Tip: Focus on high protein & fiber foods for longer satiety.';
      } else if (data.objective === 'muscle_gain') {
        nutritionTip = 'Tip: Ensure adequate protein intake (1.6-2.2g/kg body weight).';
      } else {
        nutritionTip = 'Tip: Maintain a balanced macronutrient profile for optimal health.';
      }
      
      outputHtml += `<p><em>${nutritionTip}</em></p>`;
      resultDiv.innerHTML = outputHtml;
    } else {
      resultDiv.innerHTML = '⚠️ Failed to get recommendations.';
    }
  } catch (err) {
    resultDiv.classList.remove('loading');
    resultDiv.innerHTML = '❌ An error occurred while calling the API.';
    console.error(err);
  }
});

// AI Chatbot
chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const question = userQuestion.value.trim();
  if (!question) return;
  
  // Keyword validation for nutrition and health topics
  const allowed = /nutrition|nutrition facts|food|diet|health|calories|vitamins|minerals|protein|carbohydrates|fat|exercise|weight|metabolism|bmi|beverages/i;
  
  if (!allowed.test(question)) {
    chatText.innerHTML = "❌ Questions are limited to nutrition and health topics only.";
    return;
  }
  
  // Show the question and clear input
  chatText.innerHTML = `<div style="margin-bottom:10px"><strong>You:</strong> ${question}</div>`;
  userQuestion.value = '';
  
  // Show typing indicator with animation
  typingIndicator.style.display = 'flex';
  typingIndicator.innerHTML = '<div class="loading-spinner"></div> AI is typing...';
  
  try {
    const res = await fetch('https://backend-api-service-v2-1036840411639.asia-southeast2.run.app/api/askai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question })
    });
    
    const json = await res.json();
    typingIndicator.style.display = 'none';
    
    const reply = json.reply || "Sorry, I couldn't answer this question.";
    
    // Parse markdown to HTML and animate typing per chunk
    const html = marked.parse(reply);
let currentIndex = 0;

function animateHTMLText() {
  if (currentIndex <= html.length) {
    // Get substring from parsed HTML result
    chatText.innerHTML = `<div style="margin-bottom:10px"><strong>You:</strong> ${question}</div><div><strong>AI:</strong> ${html.substring(0, currentIndex)}</div>`;
    currentIndex++;
    
    const delay = html.length > 100 ? 10 : 20;
    setTimeout(animateHTMLText, delay);
  }
}

    
    animateHTMLText();
  } catch (err) {
    typingIndicator.style.display = 'none';
    chatText.innerHTML = `<div style="margin-bottom:10px"><strong>You:</strong> ${question}</div><div><strong>AI:</strong> ❌ An error occurred while calling the AI.</div>`;
    console.error(err);
  }
});

// Enter key to submit in chat input
userQuestion.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    chatForm.dispatchEvent(new Event('submit'));
  }
});

// Add hover effects for buttons
document.querySelectorAll('button').forEach(button => {
  button.addEventListener('mouseenter', () => {
    button.style.transform = 'translateY(-2px)';
  });
  
  button.addEventListener('mouseleave', () => {
    button.style.transform = 'translateY(0)';
  });
});
