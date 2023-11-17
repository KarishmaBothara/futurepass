export const getLogoutSource = (form: string) => {
  return `
  <!DOCTYPE html>
  <head>
    <title>Future Pass</title>
    <style>
      body {
        background-color: #000000;
      }
  
      .page {
        width: 100%;
        min-height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        color: #ffffff;
        margin-top: 300px;
      }
  
      .container {
        box-sizing: border-box;
        gap: var(--space-extraLarge);
        padding-inline: 124px;
        animation: 500ms ease-out 0s 1 normal none running k-bxrrIA;
        line-height: 1.48;
        max-height: calc(100vh - 100px);
        border: 1px solid #4b4b4b;
        border-radius: 8px;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding-block: 48px 84px;
        width: 100%;
        max-width: 648px;
        position: relative;
        margin: 16px;
      }
  
      .text {
        display: flex;
        flex-direction: column;
        text-align: left;
        gap: 16px;
        margin-bottom: 20px;
        text-align-last: center;
        font-size: 30px;
        font-family: ObjektivMk1Medium;
        margin-top: 20px;
      }
  
      .button {
        border-radius: 2px;
        width: 100%;
        padding: 13px 24px;
        display: flex;
        justify-content: center;
        align-items: center;
        border: 1px solid #ffffff;
        background-color: #000000;
        margin-bottom: 24px;
        cursor: pointer;
      }
  
      .button div {
        width: 100%;
        display: flex;
        align-items: center;
        position: relative;
        font-family: ObjektivMk1Medium;
      }
  
      .button div span {
        color: #ffffff;
        width: 100%;
      }
  
      .poweredby {
        font-family: ObjektivMk1Medium;
        display: flex;
        justify-content: center;
        align-items: center;
        color: #767676;
        font-size: 12px;
        position: absolute;
        bottom: 24px;
        text-decoration: underline;
        right: 0px;
        left: 0px;
        line-height: 1;
      }
    </style>
  </head>
  <body>
    <div class="page">
      <div class="container">
        <svg viewBox="0 0 1117 1024" style="display: inline-block; stroke: currentcolor; fill: currentcolor; width: 64px; height: 64px;">
          <path d="M1038.68 730.159c-75.427-119.128-195.714-254.832-338.695-382.101-142.983-127.3-291.689-231.079-418.723-292.215-130.048-62.592-223.174-72.947-262.178-29.113-79.331 89.124 95.476 369.861 397.947 639.185 142.983 127.299 291.686 231.080 418.723 292.215 77.049 37.085 141.13 55.843 188.702 55.843 32.684 0 57.595-8.865 73.477-26.729 39.003-43.834 17.962-135.11-59.252-257.050v-0.035zM1013.869 867.847c-8.336 9.363-22.198 13.994-40.855 13.994-86.777 0-276.636-100.238-489.949-290.132-116.88-104.043-216.029-213.811-279.183-309.022-60.342-90.976-80.919-158.861-56.505-186.286 8.469-9.528 22.43-14.225 41.121-14.225 35.1 0 86.941 16.574 150.459 48.796 101.893 51.708 222.345 137.49 339.226 241.566 116.88 104.045 216.027 213.811 279.182 309.022 60.342 90.978 80.919 158.862 56.504 186.287z" fill="rgb(255, 255, 255)"></path>
        </svg>
        <div class="text">Do you want to sign-out of your FPass</div> ${form} <button class="button" type="submit" form="op.logoutForm" value="yes" name="logout">
          <div>
            <span style="font-size: 14px;">Yes, sign me out</span>
          </div>
        </button>
        <button class="button">
          <div>
            <span style="font-size: 14px;">No, stay signed in</span>
          </div>
        </button>
        <div class="poweredby">
          <span>Powered by</span>
          <svg color="#ffffff" class="icon-right" viewBox="0 0 1131 1024" style="display: inline-block; stroke: currentcolor; fill: currentcolor; width: 21px; height: 21px;">
            <path d="M1049.483 736.179c-21.114-33.355-45.763-68.011-73.414-103.434h69.278c11.541 0 20.914-9.64 20.914-21.514v-131.152c0-11.874-9.373-21.514-20.914-21.514h-523.441c-47.231 0-88.624 25.517-111.906 63.875-83.187-81.653-153.4-163.873-202.198-237.455-60.84-91.726-81.586-160.171-56.97-187.822 8.539-9.606 22.615-14.343 41.46-14.343 35.39 0 87.657 16.711 151.699 49.199 34.256 17.378 70.613 38.625 108.237 63.074h-199.196c0 97.664 77.050 176.848 172.112 176.848h615.334c14.276 0 25.817-11.874 25.817-26.551v-123.781c0-14.643-11.574-26.551-25.817-26.551h-526.309c-79.685-57.271-157.369-104.701-228.349-138.857-131.119-63.008-225.013-73.448-264.339-29.252-79.985 89.858 96.263 372.909 401.228 644.453 144.161 128.35 294.091 232.985 422.175 294.625 77.684 37.391 142.293 56.303 190.257 56.303 32.955 0 58.071-8.939 74.082-26.951 39.326-44.195 18.112-136.222-59.739-259.169v-0.033zM1024.467 875.003c-8.405 9.439-22.381 14.109-41.193 14.109-71.113 0-210.871-66.743-376.178-194.527v-16.377c0-25.116 19.813-45.463 44.229-45.463h277.347c14.076 18.545 27.051 36.757 38.792 54.435 60.84 91.726 81.586 160.171 56.97 187.822h0.033z" fill="rgb(255, 255, 255)"></path>
            <path d="M390.087 691.017v185.321c0 11.874 9.373 21.514 20.914 21.514h175.147c11.541 0 20.914-9.64 20.914-21.514v-11.174c-69.178-48.965-139.558-105.102-208.602-166.575-2.835-2.502-5.57-5.070-8.372-7.572v0z" fill="rgb(255, 255, 255)"></path>
          </svg>
        </div>
      </div>
    </div>
  </body>undefined</html>
  `
}
