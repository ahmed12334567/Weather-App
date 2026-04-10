const API_Key = "c8dbfe81dedf2bfe8cdf86bbc9789a53";

async function initApp() {
    let locationOfUser = sessionStorage.getItem("location");

    if (locationOfUser && locationOfUser !== "undefined" && locationOfUser !== "[object Promise]") {
        getWeatherData(locationOfUser);
    } else {
        // بننادي الدالة اللي بتجيب الموقع وتخزنه
        getUserLocation();
    }
}

initApp();
function getUserLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                // 1. استخراج الإحداثيات
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                const query = `${lat},${lon}`;

                // 2. التخزين فوراً في الـ Storage بعد النجاح
                sessionStorage.setItem("location", query);

                // 3. نداء دالة الطقس بالقيمة الجديدة
                getWeatherData(query);
            },
            (error) => {
                console.error("Error getting location:", error);
                // ممكن تحط مدينة افتراضية هنا لو الـ GPS مقفول
                getWeatherData("Cairo");
            }
        );
    } else {
        getWeatherData("Cairo");
    }
}

// دالة بتجيب الطقس عن طريق الإحداثيات (أدق حاجة في العالم)
async function getWeatherData(query) {
    let url;

    // لو الـ query عبارة عن إحداثيات (فيها فاصلة)
    if (query.includes(',')) {
        const [lat, lon] = query.split(',');
        url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_Key}&units=metric&lang=en`;
        console.log(url);
        
    } else {
        // لو الـ query اسم مدينة عادية
        url = `https://api.openweathermap.org/data/2.5/forecast?q=${query}&appid=${API_Key}&units=metric&lang=en`;
    }

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("City or Location not found");
        const data = await response.json();
        displayWeather(data);
        displayWeekDay(data);
        console.log(data);
        
    } catch (error) {
        console.error("Fetch Error:", error);
    }
}

const customIcons = {
    "01d": "sun-1.png",           // شمس
    "01n": "032-moon.png",          // قمر
    "02d": "sun-2.png",    // سحب خفيفة نهاراً
    "02n": "019-half-moon.png",
    "03d": "028-cloud-1.png",        // غيوم
    "03n": "035-cloud-2.png",
    "04d": "clouds.png", // غيوم متفرقة
    "04n": "035-cloud-2.png",
    "09d": "024-rain.png",          // مطر
    "10d": "cloudy-1.png",      // مطر وشمس
    "11d": "thunder.png",  // رعد وبرق
    "13d": "021-snow-1.png",          // ثلج
    "50d": "028-cloud-1.png"           // ضباب
};
function displayWeather(data) {
    const container = document.getElementById("forecast-container");
    container.innerHTML = "";
    // بناخد أول 8 مواعيد (توقعات الـ 24 ساعة الجاية)
    const nextHours = data.list.slice(0, 4);

    nextHours.forEach(hour => {
        const time = new Date(hour.dt * 1000).toLocaleTimeString('en-US', {
            hour: 'numeric',
            hour12: true
        });
        const iconCode = hour.weather[0].icon;
        const myIcon = customIcons[iconCode] || `${iconCode}.png`;
        const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
        // جوه الـ forEach في ملف الـ JS بتاعك
        const hourHTML = `
    <div class="flex flex-col items-center justify-between 
                bg-white/5 backdrop-blur-sm border border-white/10 
                rounded-3xl py-4 h-36 w-16 md:w-20 md:w-28 mt-5
                transition-all duration-300 hover:bg-white/10 shadow-lg">
        
        <span class="text-white/60 text-xs font-semibold uppercase">${time}</span>
        
        <div class="w-12 h-12 md:w-16 md:h-16 flex items-center justify-center mx-auto overflow-hidden">
            <img src="public/icons/${myIcon}" alt="weather" class="w-6 h-6 mx-auto object-contain">
        </div>
        
        <span class="text-white text-xl font-black">${Math.round(hour.main.temp)}°</span>
    </div>
`;
        container.innerHTML += hourHTML;
    });

    document.querySelector(".cityName").textContent = data.city.name;
    document.querySelector(".cityTemp").textContent = Math.round(data.list[0].main.temp) + "°";
    document.querySelector(".description").textContent = data.list[0].weather[0].description;
}
function displayWeekDay(data){
   let container = document.querySelector(".week-container")
   container.innerHTML = ""
const dailyData = data.list.filter(reading => 
        reading?.dt_txt?.includes("12:00:00")
    );
    console.log(dailyData);
    
    dailyData.forEach(day => {
        const data = new Date(day.dt * 1000)
        const nameOfDay = data.toLocaleDateString("en-US", {weekday: "short"})
        const iconOfDay = day.weather[0].icon
        const myIcon = customIcons[iconOfDay] || `${iconOfDay}.png`
    
        const dayHTML = `
        <div class="flex flex-col items-center justify-between 
                bg-white/5 backdrop-blur-sm border border-white/10 
                rounded-3xl p-4 h-36 w-24 md:w-28 mt-5
                transition-all duration-300 hover:bg-white/10 shadow-lg">
        
        <span class="text-white/60 text-xs font-semibold uppercase">${nameOfDay}</span>
        
        <div class="w-12 h-12 md:w-16 md:h-16 flex items-center justify-center mx-auto overflow-hidden">
            <img src="public/icons/${myIcon}" alt="weather" class="w-6 h-6 mx-auto object-contain">
        </div>
        
        <span class="text-white text-xl font-black">${Math.round(day.main.temp)}°</span>

    </div>
        `
        container.innerHTML += dayHTML
    })
}
