const apiKey = "e8318b146cba4acb8a7145040260201";
const forecastDays = 5;
let chart;

const city = document.getElementById("city");
const country = document.getElementById("country");
const wind = document.getElementById("wind");
const uv = document.getElementById("uv");
const humidity = document.getElementById("humidity");
const dew = document.getElementById("dew");
const visibility = document.getElementById("visibility");
const currentTime = document.querySelectorAll(".currentTime");


const form = document.getElementById("form");
const input = document.getElementById("input");
form.addEventListener("submit", (e)=>{
    e.preventDefault();
    const inputValue = input.value.trim();
    if(!inputValue){
        return
    }
    weatherRender(inputValue);
})

async function weatherRender(city) {
    try {
    const res = await fetch(
        `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${city}&days=${forecastDays}&aqi=no&alerts=no`
    );
    
    if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const data = await res.json();

    const chanceOfRain = [];
    const labels = [];

    data.forecast.forecastday.forEach(day => {
        chanceOfRain.push(Number(day.day.daily_chance_of_rain));
        labels.push(day.date);
    })

    chartRender(labels, chanceOfRain);
    render(data.location, data.current, data.forecast.forecastday);

    console.log(data);
  } 
  catch (error) {
    console.log("Error in weatherRender1:", error);
  }
}

weatherRender("Tashkent");

const forecastCards = document.querySelector(".forecastCards");

function render(location, current, forecast){
    city.textContent = location.name;
    country.textContent = location.country;
    const { day, time } = getDayAndTime(location.localtime);

    wind.textContent = current.wind_kph + " km/hour";
    uv.textContent = current.uv + " UV";
    humidity.textContent = current.humidity + " %";
    dew.textContent = current.dewpoint_c;
    visibility.textContent = current.vis_km + " km";


    const todayCard = document.createElement("div");
    todayCard.classList = "w-[250px] h-[240px] flex flex-col justify-center items-center gap-8 rounded-[10px] border box-border p-2 ";
    todayCard.innerHTML = `
        <div class="w-[100%] flex justify-between items-center border-b">
            <span>${day}</span>
            <span>${time}</span>
        </div>
        <div class="w-[100%] flex justify-between items-start">
            <div class="flex flex-col gap-2 items-start justify-between">
                <strong class="text-3xl">${current.temp_c}°</strong>
                <strong class="flex justify-center items-center gap-1 text-xs"><p class="opacity-55">Real feel</p> ${current.feelslike_c} °</strong>
                <strong class="flex justify-center items-center gap-1 text-xs"><p class="opacity-55">Wind N-E</p> ${current.wind_kph} km/h</strong>
                <strong class="flex justify-center items-center gap-1 text-xs"><p class="opacity-55">Pressure</p> ${current.pressure_mb} MB</strong>
                <strong class="flex justify-center items-center gap-1 text-xs"><p class="opacity-55">Humidity</p> ${current.humidity} %</strong>
            </div>
            <div class="flex flex-col gap-2 items-end justify-between">
                <img class="" src="${"https:" + current.condition.icon}" />
                <strong class="flex justify-center items-center gap-1 text-xs"><p class="opacity-55">Sunrise</p> ${forecast[0].astro.sunrise}</strong>
                <strong class="flex justify-center items-center gap-1 text-xs"><p class="opacity-55">Sunset</p> ${forecast[0].astro.sunset}</strong>
            </div>
        </div>
    `;
    forecastCards.innerHTML = "";
    forecastCards.appendChild(todayCard);
    for(let i=1; i<forecast.length; i++){
        const nextDay = document.createElement("div");
        nextDay.classList = "w-fit h-[240px] border box-border p-2 flex flex-col items-center justify-between rounded-[10px]";
        nextDay.innerHTML = `
            <div class="w-[100%] flex justify-between items-center border-b">
                <span>${new Date(forecast[i].date).toLocaleDateString("en-US", {weekday: "long"})}</span>
            </div>
            <img class="w-[80px]" src="${"https:" + forecast[i].day.condition.icon}"/>
            <strong class="text-2xl">${forecast[i].day.avgtemp_c}°</strong>
        `;
        forecastCards.appendChild(nextDay);
    }
}


function getDayAndTime(localtime) {
  const date = new Date(localtime.replace(" ", "T"));

  return {
    day: date.toLocaleDateString("en-US", { weekday: "long" }),
    time: date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    })
  };
}


async function chartRender(lableList, chanceList) {
    try{
        const ctx = document.getElementById('myChart');

        if(chart){
            chart.destroy();
        }

        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: lableList,
                datasets: [{
                label: '% of Rain',
                data: chanceList,
                borderWidth: 1
                }]
            },
            options: {
                scales: {
                y: {
                    beginAtZero: true
                }
                }
            }
        });
    }catch(error){
        console.log("Chart error", error)
    }
}



const otherCities = [
  { country: "USA", city: "California" },
  { country: "USA", city: "New York" },
  { country: "China", city: "Beijing" },
  { country: "China", city: "Shanghai" },
  { country: "UAE", city: "Dubai" },
  { country: "UAE", city: "Abu Dhabi" },
  { country: "UK", city: "London" },
  { country: "France", city: "Paris" },
  { country: "Germany", city: "Berlin" },
  { country: "Italy", city: "Rome" },
  { country: "Spain", city: "Madrid" },
  { country: "Japan", city: "Tokyo" },
  { country: "South Korea", city: "Seoul" },
  { country: "India", city: "New Delhi" },
  { country: "Turkey", city: "Istanbul" },
  { country: "Russia", city: "Moscow" },
  { country: "Canada", city: "Toronto" },
  { country: "Australia", city: "Sydney" },
  { country: "Brazil", city: "São Paulo" },
  { country: "Uzbekistan", city: "Tashkent" }
];

const otherCityList = document.querySelector(".otherCityList");
otherCityList.addEventListener("click", (e)=>{
    if(e.target.classList.contains("otherCity")){
        console.log("hello", e.target.dataset.city, e.target.dataset.country);
        weatherRender(e.target.dataset.city);
        otherCityListRender();
    }
})
function otherCityListRender(){
    otherCityList.innerHTML = "";
    const num = Math.floor(Math.random()*otherCities.length);
    for(let i=0; i<4; i++){
        const otherCity = document.createElement("div");
        otherCity.classList = "w-[100%] flex items-center justify-between p-3 bg-grey-500 border hover:scale-110 transition rounded-[10px] otherCity";
        otherCity.innerHTML = `
            <div class="flex flex-col gap-1">
                    <span class="text-xs opacity-45">${otherCities[((num + i) % otherCities.length)].country}</span>
                    <h3>${otherCities[((num + i) % otherCities.length)].city}</h3>
            </div>
            <ion-icon name="play-outline"></ion-icon>
        `;
        otherCity.dataset.city = otherCities[((num + i) % otherCities.length)].city;
        otherCity.dataset.country = otherCities[((num + i) % otherCities.length)].country;
        otherCityList.appendChild(otherCity);
    }
}
otherCityListRender();







const themeSwitcher = document.querySelector(".themeSwitcher");
let isDarkMode = true;
themeSwitcher.addEventListener("click", ()=>{
    if(isDarkMode){
        document.documentElement.dataset.theme = "light";
    }else{
        document.documentElement.dataset.theme = "dark";
    }
    isDarkMode = !isDarkMode;
})