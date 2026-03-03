# Page snapshot

```yaml
- generic [ref=e3]:
  - heading "Property Manager Login" [level=1] [ref=e4]
  - generic [ref=e5]:
    - generic [ref=e6]:
      - generic [ref=e7]: Email
      - textbox "Email" [ref=e8]
      - text: Email is required
    - generic [ref=e9]:
      - generic [ref=e10]: Password
      - textbox "Password" [ref=e11]
      - text: Password is required
    - generic [ref=e13]:
      - checkbox "Remember me" [ref=e14]
      - text: Remember me
    - button "Login" [active] [ref=e15]
  - link "Forgot Password?" [ref=e17] [cursor=pointer]:
    - /url: /forgot-password
```