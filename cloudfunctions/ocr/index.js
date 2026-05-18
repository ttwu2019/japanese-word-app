const cloud=require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main=async (event, context) => {
  const { fileID }=event
  try {
    const res=await cloud.openapi.ocr.printedText({
      type: 'GENERAL_BASIC',
      imgUrl: fileID
    })
    return res
  } catch (err) {
    console.log('OCR识别错误：', err)
    return { errMsg: '识别失败', error: err }
  }
}