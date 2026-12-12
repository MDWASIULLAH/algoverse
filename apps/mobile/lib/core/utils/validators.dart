class Validators {
  static String? validateEmail(String? value) {
    if (value == null || value.isEmpty) {
      return 'Email is required';
    }
    if (!value.isValidEmail()) {
      return 'Enter a valid email address';
    }
    return null;
  }
  
  static String? validatePassword(String? value) {
    if (value == null || value.isEmpty) {
      return 'Password is required';
    }
    if (value.length < 8) {
      return 'Password must be at least 8 characters';
    }
    if (!RegExp(r'[A-Z]').hasMatch(value)) {
      return 'Password must contain at least one uppercase letter';
    }
    if (!RegExp(r'[a-z]').hasMatch(value)) {
      return 'Password must contain at least one lowercase letter';
    }
    if (!RegExp(r'[0-9]').hasMatch(value)) {
      return 'Password must contain at least one number';
    }
    if (!RegExp(r'[!@#$%^&*(),.?":{}|<>]').hasMatch(value)) {
      return 'Password must contain at least one special character';
    }
    return null;
  }
  
  static String? validateConfirmPassword(String? value, String? password) {
    if (value == null || value.isEmpty) {
      return 'Please confirm your password';
    }
    if (value != password) {
      return 'Passwords do not match';
    }
    return null;
  }
  
  static String? validateUsername(String? value) {
    if (value == null || value.isEmpty) {
      return 'Username is required';
    }
    if (value.length < 3) {
      return 'Username must be at least 3 characters';
    }
    if (value.length > 20) {
      return 'Username must be at most 20 characters';
    }
    if (!RegExp(r'^[a-zA-Z0-9_]+$').hasMatch(value)) {
      return 'Username can only contain letters, numbers, and underscores';
    }
    return null;
  }
  
  static String? validateRequired(String? value, String fieldName) {
    if (value == null || value.trim().isEmpty) {
      return '$fieldName is required';
    }
    return null;
  }
  
  static String? validateMinLength(String? value, int minLength, String fieldName) {
    if (value == null || value.length < minLength) {
      return '$fieldName must be at least $minLength characters';
    }
    return null;
  }
  
  static String? validateMaxLength(String? value, int maxLength, String fieldName) {
    if (value != null && value.length > maxLength) {
      return '$fieldName must be at most $maxLength characters';
    }
    return null;
  }
  
  static String? validateNumber(String? value, {num? min, num? max}) {
    if (value == null || value.isEmpty) {
      return 'Value is required';
    }
    final number = num.tryParse(value);
    if (number == null) {
      return 'Enter a valid number';
    }
    if (min != null && number < min) {
      return 'Value must be at least $min';
    }
    if (max != null && number > max) {
      return 'Value must be at most $max';
    }
    return null;
  }
  
  static String? validateUrl(String? value) {
    if (value == null || value.isEmpty) return null;
    if (!value.isValidUrl()) {
      return 'Enter a valid URL';
    }
    return null;
  }
  
  static String? validateCode(String? value, String language) {
    if (value == null || value.trim().isEmpty) {
      return 'Code cannot be empty';
    }
    if (value.length > 100000) {
      return 'Code is too long (max 100,000 characters)';
    }
    return null;
  }
  
  static String? validateFileName(String? value) {
    if (value == null || value.trim().isEmpty) {
      return 'File name is required';
    }
    if (value.length > 255) {
      return 'File name is too long';
    }
    final invalidChars = RegExp(r'[<>:"\\/|?*]');
    if (invalidChars.hasMatch(value)) {
      return 'File name contains invalid characters';
    }
    if (value.startsWith('.') || value.endsWith('.')) {
      return 'File name cannot start or end with a dot';
    }
    return null;
  }
  
  static String? validateProjectName(String? value) {
    if (value == null || value.trim().isEmpty) {
      return 'Project name is required';
    }
    if (value.length < 2) {
      return 'Project name must be at least 2 characters';
    }
    if (value.length > 50) {
      return 'Project name must be at most 50 characters';
    }
    return null;
  }
  
  static List<String?> validateForm(Map<String, String?> Function() getFields) {
    final fields = getFields();
    return fields.values.map((v) => v).toList();
  }
  
  static bool isFormValid(Map<String, String?> Function() getFields) {
    final errors = validateForm(getFields);
    return errors.every((e) => e == null);
  }
  
  static String? combineValidators(String? value, List<String? Function(String?)> validators) {
    for (final validator in validators) {
      final error = validator(value);
      if (error != null) return error;
    }
    return null;
  }
}

extension ValidatorExtensions on String? {
  String? required([String fieldName = 'Field']) => Validators.validateRequired(this, fieldName);
  String? email() => Validators.validateEmail(this);
  String? password() => Validators.validatePassword(this);
  String? minLength(int length, [String fieldName = 'Field']) => Validators.validateMinLength(this, length, fieldName);
  String? maxLength(int length, [String fieldName = 'Field']) => Validators.validateMaxLength(this, length, fieldName);
  String? number({num? min, num? max}) => Validators.validateNumber(this, min: min, max: max);
  String? url() => Validators.validateUrl(this);
}

