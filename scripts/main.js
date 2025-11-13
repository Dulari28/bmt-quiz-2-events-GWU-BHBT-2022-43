// EVENTS DATA
const events = [
  { title:"State of Web Assembly in 2025", type:"Talk", date:"2025-11-22T11:30:00", description:"Discover how WebAssembly is enabling near-native performance for web applications.", image:"images/webassembly.jpg" },
  { title:"Data Visualization with D3.js", type:"Workshop", date:"2025-11-22T13:30:00", description:"Learn to create stunning, interactive data visualizations for the web from scratch.", image:"images/d3.jpg" },
  { title:"Closing Panel: Ask Me Anything with Speakers", type:"Panel", date:"2025-11-22T16:00:00", description:"An open Q&A session with a panel of the conference's top speakers. No topic is off-limits!", image:"images/panel.jpg" },
  { title:"Pre-Conference Hackathon", type:"Social", date:"2025-11-19T09:00:00", description:"A 24-hour coding challenge with prizes for the most innovative projects. Kicks off before the main event.", image:"images/hackathon.jpg" },
  { title:"API Design Best Practices", type:"Talk", date:"2025-11-21T15:00:00", description:"Learn how to design, document, and maintain clean, consistent, and easy-to-use RESTful APIs.", image:"images/api.jpg" },
  { title:"DevOps Culture and Tooling", type:"Talk", date:"2025-11-20T15:30:00", description:"An introduction to the principles of DevOps and the tools that enable continuous integration and deployment.", image:"images/devops.jpg" },
  { title:"Mobile-First Design in Practice", type:"Workshop", date:"2025-11-20T13:00:00", description:"A hands-on session focusing on practical techniques for designing and building mobile-first responsive websites.", image:"images/mobile-first.jpg" },
  { title:"Closing Ceremony & Awards", type:"Social", date:"2025-11-22T17:30:00", description:"Join us as we celebrate the best of the conference and announce the hackathon winners.", image:"images/awards.jpg" }
];

// DOM ELEMENTS
const eventContainer = document.getElementById("event-container");
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");
const resultCount = document.getElementById("result-count");
const darkToggle = document.getElementById("dark-toggle");

// DARK MODE
function applyDarkMode(mode){
  document.body.classList.toggle('dark-mode', mode==='dark');
  localStorage.setItem('theme', mode);
}
let savedTheme = localStorage.getItem('theme');
if(savedTheme) applyDarkMode(savedTheme);
else if(window.matchMedia('(prefers-color-scheme: dark)').matches) applyDarkMode('dark');

darkToggle.addEventListener('click',()=>{
  const current = document.body.classList.contains('dark-mode')?'dark':'light';
  applyDarkMode(current==='dark'?'light':'dark');
});

// FORMAT DATE
function formatDate(dateString){
  return new Date(dateString).toLocaleString("en-US",{weekday:"short",year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});
}

// GOOGLE CALENDAR LINK
function generateGoogleCalendarLink(event){
  const start = event.date.replace(/-|:/g,"").replace(".000","");
  const endDate = new Date(event.date);
  endDate.setHours(endDate.getHours()+1);
  const end = endDate.toISOString().replace(/-|:|\.\d+/g,"");
  return `https://calendar.google.com/calendar/r/eventedit?text=${encodeURIComponent(event.title)}&dates=${start}/${end}&details=${encodeURIComponent(event.description)}`;
}

// COUNTDOWN
function startCountdown(){
  document.querySelectorAll(".countdown").forEach(timer=>{
    const date = new Date(timer.dataset.date);
    function updateTimer(){
      const now = new Date();
      const diff = date-now;
      if(diff<=0){ timer.textContent="Event has ended"; return; }
      const days = Math.floor(diff/86400000);
      const hours = Math.floor((diff%86400000)/3600000);
      const mins = Math.floor((diff%3600000)/60000);
      const secs = Math.floor((diff%60000)/1000);
      timer.textContent=`Countdown: ${days}d ${hours}h ${mins}m ${secs}s`;
    }
    updateTimer();
    setInterval(updateTimer,1000);
  });
}

// RENDER EVENTS
function renderEvents(filteredEvents, searchTerm=""){
  eventContainer.innerHTML="";
  filteredEvents.forEach(event=>{
    const card = document.createElement("div");
    card.classList.add("event-card");
    const regex = new RegExp(`(${searchTerm})`,"gi");
    const highlightedTitle = searchTerm? event.title.replace(regex,"<mark>$1</mark>"):event.title;
    const highlightedDesc = searchTerm? event.description.replace(regex,"<mark>$1</mark>"):event.description;

    card.innerHTML = `
      <img src="${event.image}" alt="${event.title}">
      <h2>${highlightedTitle}</h2>
      <p><strong>${event.type}</strong> | ${formatDate(event.date)}</p>
      <p>${highlightedDesc}</p>
      <p class="countdown" data-date="${event.date}"></p>
      <a href="${generateGoogleCalendarLink(event)}" target="_blank" class="calendar-btn">Add to Calendar</a>
    `;
    eventContainer.appendChild(card);
    setTimeout(()=>card.classList.add("show"),50);
  });
  resultCount.textContent=`Showing ${filteredEvents.length} event(s)`;
  startCountdown();
}

// FILTER BUTTONS
filterButtons.forEach(btn=>{
  btn.addEventListener("click",()=>{
    filterButtons.forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    const type = btn.dataset.type;
    const filtered = type==="All"?events:events.filter(e=>e.type===type);
    renderEvents(filtered,searchInput.value.trim());
  });
});

// SEARCH INPUT
searchInput.addEventListener("input",e=>{
  const term = e.target.value.trim().toLowerCase();
  const activeType = document.querySelector(".filter-btn.active").dataset.type;
  let filtered = activeType==="All"?events:events.filter(e=>e.type===activeType);
  filtered = filtered.filter(e=>e.title.toLowerCase().includes(term)||e.description.toLowerCase().includes(term));
  renderEvents(filtered,term);
});

// INITIAL RENDER
document.addEventListener("DOMContentLoaded",()=>renderEvents(events));
