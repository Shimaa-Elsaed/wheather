import { useState } from "react";
import "./App.css"; // استيراد ملف التنسيق

function App() {
  // 🧾 الحالات (States)
  const [city, setCity] = useState(""); // لتخزين اسم المدينة اللي المستخدم يكتبها
  const [loading, setLoading] = useState(false); // لتفعيل حالة التحميل (Loading)
  const [error, setError] = useState(null); // لتخزين الأخطاء لو حصلت أثناء الجلب
  const [weather, setWeather] = useState(null); // لتخزين بيانات الطقس اللي بتيجي من الـ API

  const apikey = "d40128a5163d41759cb203338252210"; // 🔑 مفتاح API الخاص بموقع WeatherAPI

  // 🛰️ دالة جلب الطقس حسب الموقع الجغرافي
  async function getlocation() {
    if (!navigator.geolocation) {
      // لو المتصفح مش بيدعم تحديد الموقع
      setError("❌ Geolocation is not supported by your browser");
      return;
    }

    setError(null); // حذف أي خطأ قديم
    setLoading(true); // تفعيل التحميل
    setWeather(null); // حذف البيانات القديمة

    // 📍 نحصل على الإحداثيات من المتصفح
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords; // استخراج خطوط الطول والعرض

        try {
          // جلب البيانات من API
          const response = await fetch(
            `https://api.weatherapi.com/v1/forecast.json?key=${apikey}&q=${latitude},${longitude}&days=3`
          );

          if (!response.ok) throw new Error("City not found"); // لو فيه خطأ في الجلب

          const data = await response.json(); // تحويل الرد إلى JSON
          setWeather(data); // حفظ بيانات الطقس في الحالة
        } catch (error) {
          setError("⚠️ Error fetching weather data"); // في حالة وجود خطأ
        } finally {
          setLoading(false); // إنهاء التحميل
        }
      },
      () => {
        setError("⚠️ Unable to retrieve your location"); // لو فشل تحديد الموقع
        setLoading(false);
      }
    );
  }

  // 🔍 دالة جلب الطقس باستخدام اسم المدينة
  async function weatherApp() {
    if (!city) return; // لو المستخدم ما كتبش اسم مدينة

    setError(null);
    setLoading(true);
    setWeather(null);

    try {
      const response = await fetch(
        `https://api.weatherapi.com/v1/forecast.json?key=${apikey}&q=${city}&days=3`
      );

      if (!response.ok) throw new Error("City not found"); // لو المدينة مش موجودة

      const data = await response.json(); // تحويل الرد إلى JSON
      setWeather(data); // حفظ البيانات في الحالة
    } catch (error) {
      setError("⚠️ Error fetching weather data"); // عرض الخطأ لو حصل
    } finally {
      setLoading(false); // إنهاء التحميل
    }
  }

  return (
    <div className="App">
      <div className="weather-container">
        <h1 className="title">🌤️ Weather App</h1> {/* عنوان التطبيق */}
        {/* مربع البحث */}
        <div className="search-box">
          <input
            type="text"
            placeholder="Enter your city"
            value={city} // القيمة اللي يكتبها المستخدم
            onChange={(e) => setCity(e.target.value)} // تحديث الحالة عند الكتابة
          />

          {/* أزرار البحث والموقع */}
          <div className="btns">
            <button onClick={weatherApp} disabled={loading}>
              Search
            </button>
            <button onClick={getlocation} disabled={loading}>
              Get Location
            </button>
          </div>
        </div>
        {/* حالة التحميل */}
        {loading && <p className="loading">⏳ Loading...</p>}
        {/* حالة الخطأ */}
        {error && <p className="error">{error}</p>}
        {/* عرض النتيجة لو البيانات جاهزة */}
        {weather && !error && !loading && (
          <div className="result">
            <h2>
              {weather.location.name}, {weather.location.country}
            </h2>

            {/* 🌦️ حالة الطقس الحالية */}
            <div className="current-weather">
              <img src={weather.current.condition.icon} alt="" />{" "}
              {/* صورة الطقس */}
              <p>{weather.current.condition.text}</p> {/* وصف الحالة */}
              <p>
                🌡️ {weather.current.temp_c}°C / {weather.current.temp_f}°F
              </p>
              <p>💧 {weather.current.humidity}% Humidity</p>
              <p>🌬️ {weather.current.wind_kph} km/h Wind</p>
            </div>

            {/* 📅 توقعات 3 أيام */}
            <h2> 3-Day Forecast</h2>
            <div className="forecast-grid">
              {weather.forecast.forecastday.map((day, index) => (
                <div key={index} className="forecast-card">
                  <h3>{day.date}</h3> {/* التاريخ */}
                  <img
                    src={day.day.condition.icon}
                    alt={day.day.condition.text}
                  />
                  <p>{day.day.condition.text}</p> {/* حالة الطقس */}
                  <p>🌡️ {day.day.avgtemp_c}°C</p> {/* درجة الحرارة */}
                  <p>💧 {day.day.avghumidity}%</p> {/* الرطوبة */}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
