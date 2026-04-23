const canvas = document.getElementById("canvas")
const ctx = canvas.getContext("2d")

const trialLabel = document.getElementById("trial")
const avgLabel = document.getElementById("avg")
const lastLabel = document.getElementById("last")

const sizeSelect = document.getElementById("sizeSelect")
const distanceSelect = document.getElementById("distanceSelect")
const obstacleSelect = document.getElementById("obstacleSelect")

const startBtn = document.getElementById("startBtn")
const resetBtn = document.getElementById("resetBtn")
const downloadBtn = document.getElementById("downloadBtn")

let playerStart = {x:100,y:360}
let player = {...playerStart}

let target={x:0,y:0,r:40}

let obstacles=[]

let trial=0
let times=[]
let dataset=[]

let startTime=0
let started=false

function computeID(D,W){
return Math.log2((D/W)+1)
}

function spawnTarget(){

let D=parseInt(distanceSelect.value)
let W=parseInt(sizeSelect.value)

target.r=W/2
target.x=playerStart.x+D
target.y=playerStart.y-D*0.5

spawnObstacles()

drawScene()
}

function spawnObstacles(){

obstacles=[]
let count=parseInt(obstacleSelect.value)

for(let i=0;i<count;i++){

obstacles.push({
x:250+Math.random()*400,
y:120+Math.random()*200,
r:25
})

}
}

function drawPlayer(){

ctx.fillStyle="gray"
ctx.beginPath()
ctx.arc(player.x,player.y,20,0,Math.PI*2)
ctx.fill()

ctx.fillStyle="black"
ctx.fillText("PLAYER",player.x-25,player.y+40)
}

function drawTarget(){

ctx.strokeStyle="black"
ctx.lineWidth=2
ctx.strokeRect(target.x-target.r,target.y-target.r,target.r*2,target.r*2)

ctx.fillText("TARGET",target.x-30,target.y+5)
}

function drawLine(){

ctx.beginPath()
ctx.moveTo(playerStart.x,playerStart.y)
ctx.lineTo(target.x,target.y)
ctx.stroke()
}

function drawObstacles(){

ctx.fillStyle="rgba(200,0,0,0.7)"

obstacles.forEach(o=>{
ctx.beginPath()
ctx.arc(o.x,o.y,o.r,0,Math.PI*2)
ctx.fill()
})
}

function drawScene(){

ctx.clearRect(0,0,canvas.width,canvas.height)

drawLine()
drawPlayer()
drawTarget()
drawObstacles()

}

function animatePlayer(){

let dx=target.x-playerStart.x
let dy=target.y-playerStart.y

let step=0
let steps=30

function move(){

step++

player.x=playerStart.x+dx*(step/steps)
player.y=playerStart.y+dy*(step/steps)

drawScene()

if(step<steps) requestAnimationFrame(move)

}

move()

}

canvas.addEventListener("click",function(e){

let rect=canvas.getBoundingClientRect()

let mx=e.clientX-rect.left
let my=e.clientY-rect.top

let dPlayer=Math.sqrt((mx-playerStart.x)**2+(my-playerStart.y)**2)

let dTarget=Math.sqrt((mx-target.x)**2+(my-target.y)**2)

if(!started && dPlayer<20){

startTime=performance.now()
started=true

}

else if(started && dTarget<target.r){

let mt=performance.now()-startTime

animatePlayer()

trial++
times.push(mt)

trialLabel.innerText="Trial: "+trial
lastLabel.innerText="Last Time: "+mt.toFixed(1)+" ms"

let avg=times.reduce((a,b)=>a+b,0)/times.length
avgLabel.innerText="Avg Time: "+avg.toFixed(1)+" ms"

let D=parseInt(distanceSelect.value)
let W=parseInt(sizeSelect.value)
let ID=computeID(D,W)

dataset.push({
trial,
condition:`D${D}_W${W}`,
D,
W,
ID:ID.toFixed(3),
MT:mt.toFixed(2),
timestamp:new Date().toISOString()
})

started=false

setTimeout(spawnTarget,600)

}

})

startBtn.onclick=function(){

trial=0
times=[]
dataset=[]
player={...playerStart}

spawnTarget()

}

resetBtn.onclick=function(){

trial=0
times=[]
dataset=[]
player={...playerStart}

trialLabel.innerText="Trial: 0"
avgLabel.innerText="Avg Time: -- ms"
lastLabel.innerText="Last Time: -- ms"

ctx.clearRect(0,0,canvas.width,canvas.height)

}

downloadBtn.onclick=function(){

let csv="trial_index,condition_id,D_px,W_px,ID_bits,MT_ms,timestamp_iso\n"

dataset.forEach(d=>{
csv+=`${d.trial},${d.condition},${d.D},${d.W},${d.ID},${d.MT},${d.timestamp}\n`
})

let blob=new Blob([csv],{type:"text/csv"})
let url=URL.createObjectURL(blob)

let a=document.createElement("a")
a.href=url
a.download="fitts_data.csv"
a.click()

}