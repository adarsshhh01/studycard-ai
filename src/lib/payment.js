function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true)
      return
    }
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export async function openRazorpay({ onSuccess }) {
  const loaded = await loadRazorpay()

  if (!loaded) {
    alert("Payment system failed to load. Please check your internet connection.")
    return
  }

  const options = {
    key: "rzp_test_1DP5mmOlF5G5ag",
    amount: 7900,
    currency: "INR",
    name: "StudyCards AI",
    description: "Pro Plan — Unlimited Decks",
    handler: function (response) {
      console.log("Payment successful!", response)
      onSuccess(response)
    },
    prefill: {
      name: "",
      email: "",
    },
    theme: {
      color: "#00e5a0",
    },
    modal: {
      ondismiss: function () {
        console.log("Payment cancelled")
      },
    },
  }

  const rzp = new window.Razorpay(options)
  rzp.open()
}