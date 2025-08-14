console.log("Hello");
let songs;
let length;
let currentSong = new Audio();
let currFolder;
let previousVol;

const range = document.querySelector(".range");

range.addEventListener("input", () => {
  const val = ((range.value - range.min) / (range.max - range.min)) * 100;
  range.style.background = `linear-gradient(to right, green ${val}%, #ccc ${val}%)`;
});

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  // Pad with leading zeros if needed
  const formattedMins = String(mins).padStart(2, "0");
  const formattedSecs = String(secs).padStart(2, "0");

  return `${formattedMins}:${formattedSecs}`;
}

async function getSongs(folder) {
  let a = await fetch(`./songs/${folder}`);
  currFolder = folder;
  let response = await a.text();
  let div = document.createElement("div");
  div.innerHTML = response;
  let as = div.getElementsByTagName("a");
  songs = [];
  for (let index = 0; index < as.length; index++) {
    const element = as[index];
    if (element.href.endsWith(".mp3")) {
      let encodedURL = element.href;
      let decodedURL = decodeURIComponent(encodedURL);
      decodedURL = decodedURL.split(`/${folder}/`)[1];

      songs.push(decodedURL);
    }
  }

  // Show all the songs in the playlist
  let songUL = document
    .querySelector(".songList")
    .getElementsByTagName("ul")[0];
  songUL.innerHTML = "";
  for (const song of songs) {
    let songname = song.replace(".mp3", "");
    songUL.innerHTML =
      songUL.innerHTML +
      `<li> 
              <div class="info">
                <img src="img/music.svg" alt="music" class="invert">
                <div class="details">
                  <div class="title">${songname}</div>
                  <div>~Debkumar</div>
                </div>
              </div>
              <div class="playnow">
                <img src="img/play.svg" alt="play" class="invert">
              </div>
      </li>`;
  }

  // Attach an event listener to each song
  Array.from(
    document.querySelector(".songList").getElementsByTagName("li")
  ).forEach((e) => {
    e.addEventListener("click", (element) => {
      playMusic(
        e.querySelector(".info .details .title").innerHTML.trim() + ".mp3"
      );
    });
  });
  return songs;
}

const playMusic = (track, pause = false) => {
  currentSong.src = `./songs/${currFolder}/` + track;
  if (!pause) {
    currentSong.play();
    play.src = "img/pause.svg";
  }
  document.querySelector(".songinfo").innerHTML = track.replace(".mp3", "");
  document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
  document.querySelector(".circle").style.left = "-1%";
  document.querySelector(".progress-bar").style.width = "0%";
};

async function displayAlbums() {
  let a = await fetch(`./songs/`);
  let response = await a.text();
  let div = document.createElement("div");
  div.innerHTML = response;
  let anchors = div.getElementsByTagName("a");
  let cardContainer = document.querySelector(".cardContainer");
  let array = Array.from(anchors);
  for (let index = 0; index < array.length; index++) {
    const e = array[index];

    if (e.href.includes("/songs/")) {
      let folder = decodeURIComponent(e.href.split("/").slice(-1)[0]);
      // Get the metadata of the folder
      let data = await fetch(`songs/${folder}/info.json`);
      let response = await data.json();

      cardContainer.innerHTML =
        cardContainer.innerHTML +
        `<div data-folder="${folder}" class="card">
            <div class="play">
              <img src="img/play.svg" class alt="">
            </div>
            <img src="/songs/${folder}/cover.png" alt="">
            <h3>${response.title}</h3>
            <p>${response.description}</p>
          </div>`;
    }
  }

  // Load the playlist whenever the card is clicked
  Array.from(document.getElementsByClassName("card")).forEach((e) => {
    e.addEventListener("click", async (item) => {
      console.log(item.currentTarget.dataset.folder);
      songs = await getSongs(`${item.currentTarget.dataset.folder}`);

      document.querySelector(
        ".library"
      ).style.backgroundImage = `url('/songs/${currFolder}/cover.png')`;
      if (songs.length > 0) playMusic(songs[0]);
    });
  });
}

async function main() {
  // Get the list of all the songs
  await getSongs("Soulful");
  length = songs.length;
  playMusic(songs[0], true);

  // Display all the albums on the page
  displayAlbums();

  // Attach an event listener to plaay, next and previous
  play.addEventListener("click", () => {
    if (currentSong.paused) {
      currentSong.play();
      play.src = "img/pause.svg";
    } else {
      currentSong.pause();
      play.src = "img/play.svg";
    }
  });

  // ✅ When song ends, switch back to play icon
  currentSong.addEventListener("ended", () => {
    play.src = "img/play.svg";
  });

  // Listen for timeupdate event
  currentSong.addEventListener("timeupdate", () => {
    if (!isNaN(currentSong.duration)) {
      document.querySelector(".songtime").innerHTML = `
    ${formatTime(currentSong.currentTime)} / ${formatTime(
        currentSong.duration
      )}`;
    }

    document.querySelector(".circle").style.left =
      (currentSong.currentTime / currentSong.duration) * 100 + "%";
    document.querySelector(".progress-bar").style.width =
      (currentSong.currentTime / currentSong.duration) * 100 + "%";
  });

  // Add an event listener to the seekbar
  document.querySelector(".seekbar").addEventListener("click", (e) => {
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
    document.querySelector(".circle").style.left = percent + "%";
    currentSong.currentTime = currentSong.duration * (percent / 100);
  });

  // Add an event listener for hamburger
  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
  });

  // Add an event listener for hamburger
  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-100%";
  });

  // Restore menu on screen resize
  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1250) {
      document.querySelector(".left").style.left = "0";
    } else {
      // Optional: collapse it again if needed
      document.querySelector(".left").style.left = "-100%";
    }
  });

  // Add an event listener to previous
  previous.addEventListener("click", () => {
    let index = songs.indexOf(
      decodeURIComponent(currentSong.src.split("/").slice(-1)[0])
    );
    if (index - 1 >= 0) {
      playMusic(songs[index - 1]);
    }
  });

  // Add an event listener to next
  next.addEventListener("click", () => {
    let index = songs.indexOf(
      decodeURIComponent(currentSong.src.split("/").slice(-1)[0])
    );
    if (index + 1 < length) {
      playMusic(songs[index + 1]);
    }
  });
  // Add an event listener to change the volume

  // Set default volume on load
  range.value = 0.7;
  range.volume = 0.7;

  // Update volume on input change
  range.addEventListener("input", (e) => {
    const volume = parseFloat(e.target.value);
    currentSong.volume = volume;

    const volumeIcon = document.querySelector(".volume > img");

    if (volume === 0) {
      volumeIcon.src = volumeIcon.src.replace("speaker.svg", "mute.svg");
    } else {
      volumeIcon.src = volumeIcon.src.replace("mute.svg", "speaker.svg");
      previousVol = volume; // Update previousVol when manually increased
    }
  });

  // Add event listener to mute the track
  document.querySelector(".volume>img").addEventListener("click", (e) => {
    if (e.target.src.includes("speaker.svg")) {
      e.target.src = e.target.src.replace("speaker.svg", "mute.svg");
      previousVol = currentSong.volume;
      currentSong.volume = 0;
      document.getElementById("range").value = 0;
    } else {
      e.target.src = e.target.src.replace("mute.svg", "speaker.svg");
      currentSong.volume = previousVol;
      document.getElementById("range").value = previousVol;
    }
  });
}

window.addEventListener("error", (e) => {
  console.error("Caught error:", e.message);
});

main();
