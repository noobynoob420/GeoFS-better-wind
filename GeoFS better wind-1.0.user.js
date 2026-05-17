// ==UserScript==
// @name         GeoFS better wind
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  uses GFS data so winds correspond with altitude
// @author       noobynoob
// @match        https://geo-fs.com/geofs.php*
// @match        https://www.geo-fs.com/geofs.php*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=geo-fs.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';
    const altToPres = alt => {
        if (alt > 22000) return 30;
        else if (alt > 19300) return "50";
        else if (alt > 17700) return "70";
        else if (alt > 15800) return "100";
        else if (alt > 13500) return "150";
        else if (alt > 11800) return "200";
        else if (alt > 10400) return "250";
        else if (alt > 9200) return "300";
        else if (alt > 7200) return "400";
        else if (alt > 5600) return "500";
        else if (alt > 4200) return "600";
        else if (alt > 3000) return "700";
        else if (alt > 1900) return "800";
        else if (alt > 1500) return "850";
        else if (alt > 1000) return "900";
        else if (alt > 800) return "925";
        else if (alt > 500) return "950";
        else if (alt > 320) return "975";
        else if (alt > 110) return "1000";
        else return null;
    }

    const main = () => {
        const x = window.geofs.aircraft.instance.llaLocation;
        const pres = altToPres(x[2]);
        if (pres) {
            //console.log("https://api.open-meteo.com/v1/forecast?latitude=" + x[0] + "&longitude=" + x[1] +"&hourly=wind_speed_" + pres +"hPa&timeformat=unixtime");
            fetch("https://api.open-meteo.com/v1/forecast?latitude=" + x[0] + "&longitude=" + x[1] +"&hourly=wind_speed_" + pres +"hPa&timeformat=unixtime").then(res => {
                if (res.ok) {
                    res.json().then(jsonSpeed => {
                        fetch("https://api.open-meteo.com/v1/forecast?latitude=" + x[0] + "&longitude=" + x[1] +"&hourly=wind_direction_" + pres +"hPa&timeformat=unixtime").then(res2 => {
                            if (res2.ok) {
                                res2.json().then(jsonHdg => {
                                    let hour = Math.round(Date.now()/3600000) * 3600;
                                    let index = jsonSpeed.hourly.time.indexOf(hour);
                                    let index2 = jsonHdg.hourly.time.indexOf(hour);
                                    if (index == -1 || index2 == -1) console.log("!!!");
                                    else {
                                        console.log(jsonHdg.hourly["wind_direction_" + pres + "hPa"][index2] + "," + jsonSpeed.hourly["wind_speed_" + pres + "hPa"][index]/3.6);
                                        window.weather.setWindIndicatorVisibility(true);
                                        const setWind = setInterval(() => {
                                            window.weather.initWind(jsonHdg.hourly["wind_direction_" + pres + "hPa"][index2], jsonSpeed.hourly["wind_speed_" + pres + "hPa"][index]/3.6);
                                        }, 25);
                                        setTimeout(() => {clearInterval(setWind)}, 30000);
                                    }
                                });
                            } else console.log(":((");
                        });
                    });
                } else console.log(":((");
            });
        }
    }

    setTimeout(() => {main()},1000);
    const mainLoop = setInterval(() => {
        main();
    }, 30000);
})();